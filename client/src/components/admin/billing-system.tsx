import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBillSchema, insertCustomerSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { Product, Customer, Bill } from "@shared/schema";

const billFormSchema = insertBillSchema.extend({
  items: z.array(z.object({
    productId: z.string(),
    productName: z.string(),
    sku: z.string(),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
    total: z.number().min(0),
  })).min(1, "At least one product is required"),
});

const customerFormSchema = insertCustomerSchema;

type BillFormData = z.infer<typeof billFormSchema>;
type CustomerFormData = z.infer<typeof customerFormSchema>;

export default function BillingSystem() {
  const { toast } = useToast();
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [productSearch, setProductSearch] = useState("");

  // Fetch data
  const { data: productsData } = useQuery<{ products: Product[]; total: number }>({
    queryKey: ["/api/admin/products", "isActive=true&limit=100"],
  });

  const { data: customersData } = useQuery<{ customers: Customer[]; total: number }>({
    queryKey: ["/api/admin/customers", "limit=100"],
  });

  const products = productsData?.products || [];
  const customers = customersData?.customers || [];

  // Forms
  const billForm = useForm<BillFormData>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      customerId: "",
      customerName: "",
      customerPhone: "",
      customerAddress: "",
      items: [{ productId: "", productName: "", sku: "", quantity: 1, unitPrice: 0, total: 0 }],
      subtotal: "0",
      discount: "0",
      cgst: "0",
      sgst: "0",
      igst: "0",
      totalAmount: "0",
      paidAmount: "0",
      dueAmount: "0",
      paymentStatus: "due",
      paymentMethod: "cash",
      notes: "",
    },
  });

  const customerForm = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
      gstNumber: "",
      panNumber: "",
      totalPurchases: "0",
      totalDue: "0",
      isActive: true,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: billForm.control,
    name: "items",
  });

  // Watch form values for calculations
  const watchItems = billForm.watch("items");
  const watchDiscount = billForm.watch("discount");
  const watchPaidAmount = billForm.watch("paidAmount");

  // Calculate totals
  useEffect(() => {
    const subtotal = watchItems.reduce((sum, item) => sum + (item.total || 0), 0);
    const discount = Number(watchDiscount) || 0;
    const discountedSubtotal = subtotal - discount;
    
    // Calculate GST (9% CGST + 9% SGST = 18% total)
    const cgst = discountedSubtotal * 0.09;
    const sgst = discountedSubtotal * 0.09;
    const totalAmount = discountedSubtotal + cgst + sgst;
    
    const paidAmount = Number(watchPaidAmount) || 0;
    const dueAmount = totalAmount - paidAmount;
    
    let paymentStatus = "due";
    if (paidAmount >= totalAmount) {
      paymentStatus = "paid";
    } else if (paidAmount > 0) {
      paymentStatus = "partial";
    }

    billForm.setValue("subtotal", subtotal.toFixed(2));
    billForm.setValue("cgst", cgst.toFixed(2));
    billForm.setValue("sgst", sgst.toFixed(2));
    billForm.setValue("totalAmount", totalAmount.toFixed(2));
    billForm.setValue("dueAmount", dueAmount.toFixed(2));
    billForm.setValue("paymentStatus", paymentStatus);
  }, [watchItems, watchDiscount, watchPaidAmount, billForm]);

  // Update item total when quantity or price changes
  const updateItemTotal = (index: number) => {
    const item = billForm.getValues(`items.${index}`);
    const total = item.quantity * item.unitPrice;
    billForm.setValue(`items.${index}.total`, total);
  };

  // Mutations
  const createCustomerMutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      const response = await apiRequest("POST", "/api/admin/customers", data);
      return response.json();
    },
    onSuccess: (customer: Customer) => {
      toast({ title: "Customer created successfully" });
      setSelectedCustomer(customer);
      billForm.setValue("customerId", customer.id);
      billForm.setValue("customerName", customer.name);
      billForm.setValue("customerPhone", customer.phone);
      billForm.setValue("customerAddress", customer.address || "");
      setIsNewCustomer(false);
      customerForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/customers"] });
    },
    onError: () => {
      toast({ title: "Failed to create customer", variant: "destructive" });
    },
  });

  const createBillMutation = useMutation({
    mutationFn: async (data: BillFormData) => {
      const response = await apiRequest("POST", "/api/admin/bills", data);
      return response.json();
    },
    onSuccess: (bill: Bill) => {
      toast({ title: "Bill created successfully", description: `Bill #${bill.billNumber} has been generated.` });
      billForm.reset();
      setSelectedCustomer(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/bills"] });
    },
    onError: () => {
      toast({ title: "Failed to create bill", variant: "destructive" });
    },
  });

  // Event handlers
  const handleCustomerSelect = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (customer) {
      setSelectedCustomer(customer);
      billForm.setValue("customerId", customer.id);
      billForm.setValue("customerName", customer.name);
      billForm.setValue("customerPhone", customer.phone);
      billForm.setValue("customerAddress", customer.address || "");
    }
  };

  const handleProductSelect = (index: number, productId: string) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      billForm.setValue(`items.${index}.productId`, product.id);
      billForm.setValue(`items.${index}.productName`, product.name);
      billForm.setValue(`items.${index}.sku`, product.sku);
      billForm.setValue(`items.${index}.unitPrice`, Number(product.price));
      updateItemTotal(index);
    }
  };

  const addProductRow = () => {
    append({ productId: "", productName: "", sku: "", quantity: 1, unitPrice: 0, total: 0 });
  };

  const removeProductRow = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const onSubmitCustomer = (data: CustomerFormData) => {
    createCustomerMutation.mutate(data);
  };

  const onSubmitBill = (data: BillFormData) => {
    // Validate that customer is selected
    if (!data.customerId && !isNewCustomer) {
      toast({ title: "Please select or create a customer", variant: "destructive" });
      return;
    }

    // If new customer, create customer first
    if (isNewCustomer) {
      const customerData = customerForm.getValues();
      createCustomerMutation.mutate({
        ...customerData,
        name: data.customerName,
        phone: data.customerPhone,
        address: data.customerAddress,
      });
      return;
    }

    createBillMutation.mutate(data);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    product.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Create New Bill</h1>
        <p className="text-gray-600">Generate invoice for customer purchase</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Bill Form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Customer Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {!isNewCustomer ? (
                <>
                  <div className="flex gap-2">
                    <Select onValueChange={handleCustomerSelect} data-testid="select-customer">
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select existing customer" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name} - {customer.phone}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setIsNewCustomer(true)}
                      data-testid="button-new-customer"
                    >
                      New Customer
                    </Button>
                  </div>

                  {selectedCustomer && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium" data-testid="text-selected-customer-name">{selectedCustomer.name}</h4>
                      <p className="text-sm text-gray-600">{selectedCustomer.phone}</p>
                      {selectedCustomer.address && (
                        <p className="text-sm text-gray-600">{selectedCustomer.address}</p>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <Form {...customerForm}>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">New Customer Details</h4>
                      <Button 
                        type="button" 
                        variant="outline" 
                        size="sm"
                        onClick={() => setIsNewCustomer(false)}
                        data-testid="button-cancel-new-customer"
                      >
                        Cancel
                      </Button>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={customerForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Customer Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter customer name" 
                                {...field} 
                                data-testid="input-customer-name"
                                onChange={(e) => {
                                  field.onChange(e);
                                  billForm.setValue("customerName", e.target.value);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={customerForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter phone number" 
                                {...field} 
                                data-testid="input-customer-phone"
                                onChange={(e) => {
                                  field.onChange(e);
                                  billForm.setValue("customerPhone", e.target.value);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={customerForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Address</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Enter customer address" 
                              {...field} 
                              data-testid="textarea-customer-address"
                              onChange={(e) => {
                                field.onChange(e);
                                billForm.setValue("customerAddress", e.target.value);
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </Form>
              )}
            </CardContent>
          </Card>

          {/* Products */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Products</CardTitle>
                <Button 
                  type="button" 
                  onClick={addProductRow}
                  data-testid="button-add-product-row"
                >
                  <i className="fas fa-plus mr-2"></i>Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div key={field.id} className="grid grid-cols-12 gap-3 items-end p-3 bg-gray-50 rounded-lg">
                    
                    {/* Product Selection */}
                    <div className="col-span-5">
                      <label className="block text-sm font-medium mb-1">Product</label>
                      <Select 
                        onValueChange={(value) => handleProductSelect(index, value)}
                        data-testid={`select-product-${index}`}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Product" />
                        </SelectTrigger>
                        <SelectContent>
                          <div className="p-2">
                            <Input
                              placeholder="Search products..."
                              value={productSearch}
                              onChange={(e) => setProductSearch(e.target.value)}
                              className="mb-2"
                            />
                          </div>
                          {filteredProducts.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} - ₹{product.price} ({product.currentStock} in stock)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Quantity */}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium mb-1">Qty</label>
                      <Input
                        type="number"
                        min="1"
                        {...billForm.register(`items.${index}.quantity`, { 
                          valueAsNumber: true,
                          onChange: () => updateItemTotal(index)
                        })}
                        data-testid={`input-quantity-${index}`}
                      />
                    </div>

                    {/* Unit Price */}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium mb-1">Unit Price</label>
                      <Input
                        type="number"
                        step="0.01"
                        {...billForm.register(`items.${index}.unitPrice`, { 
                          valueAsNumber: true,
                          onChange: () => updateItemTotal(index)
                        })}
                        data-testid={`input-unit-price-${index}`}
                      />
                    </div>

                    {/* Total */}
                    <div className="col-span-2">
                      <label className="block text-sm font-medium mb-1">Total</label>
                      <Input
                        readOnly
                        value={`₹${billForm.watch(`items.${index}.total`) || 0}`}
                        className="bg-gray-100"
                        data-testid={`text-total-${index}`}
                      />
                    </div>

                    {/* Remove Button */}
                    <div className="col-span-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeProductRow(index)}
                        disabled={fields.length <= 1}
                        className="text-red-600 hover:text-red-800"
                        data-testid={`button-remove-${index}`}
                      >
                        <i className="fas fa-trash"></i>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...billForm}>
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={billForm.control}
                    name="paidAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount Paid</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            step="0.01"
                            placeholder="Enter paid amount" 
                            {...field} 
                            data-testid="input-paid-amount"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={billForm.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment-method">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="cash">Cash</SelectItem>
                            <SelectItem value="card">Card</SelectItem>
                            <SelectItem value="upi">UPI</SelectItem>
                            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={billForm.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem className="mt-4">
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Additional notes (optional)" 
                          {...field} 
                          data-testid="textarea-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Bill Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Bill Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span data-testid="text-subtotal">₹{billForm.watch("subtotal") || "0.00"}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span>Discount:</span>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0"
                    className="w-20 h-8 text-right"
                    {...billForm.register("discount", { valueAsNumber: true })}
                    data-testid="input-discount"
                  />
                </div>
                
                <div className="flex justify-between text-sm text-gray-600">
                  <span>CGST (9%):</span>
                  <span data-testid="text-cgst">₹{billForm.watch("cgst") || "0.00"}</span>
                </div>
                
                <div className="flex justify-between text-sm text-gray-600">
                  <span>SGST (9%):</span>
                  <span data-testid="text-sgst">₹{billForm.watch("sgst") || "0.00"}</span>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-primary-600" data-testid="text-total-amount">
                    ₹{billForm.watch("totalAmount") || "0.00"}
                  </span>
                </div>
                
                <div className="flex justify-between mt-2">
                  <span>Paid Amount:</span>
                  <span data-testid="text-bill-paid-amount">₹{billForm.watch("paidAmount") || "0.00"}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Due Amount:</span>
                  <span className="text-red-600" data-testid="text-due-amount">
                    ₹{billForm.watch("dueAmount") || "0.00"}
                  </span>
                </div>
                
                <div className="mt-2">
                  <Badge 
                    variant={
                      billForm.watch("paymentStatus") === "paid" ? "default" : 
                      billForm.watch("paymentStatus") === "partial" ? "secondary" : "destructive"
                    }
                    data-testid="badge-payment-status"
                  >
                    {billForm.watch("paymentStatus")?.toUpperCase() || "DUE"}
                  </Badge>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-4">
                <Button 
                  className="w-full"
                  onClick={billForm.handleSubmit(onSubmitBill)}
                  disabled={createBillMutation.isPending}
                  data-testid="button-create-bill"
                >
                  {createBillMutation.isPending ? "Creating..." : "Create Bill"}
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => {
                    billForm.reset();
                    setSelectedCustomer(null);
                    setIsNewCustomer(false);
                  }}
                  data-testid="button-reset-bill"
                >
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
