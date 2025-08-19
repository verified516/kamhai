// WhatsApp Integration Utilities
export function generateWhatsAppMessage(product: any, action: 'inquiry' | 'order' = 'inquiry') {
  const baseMessage = action === 'inquiry' 
    ? `Hi, I'm interested in ${product.name}`
    : `Hi, I want to order ${product.name}`;
    
  const details = [
    `Product: ${product.name}`,
    `SKU: ${product.sku}`,
    `Price: ₹${product.price}`,
  ];
  
  if (product.brand) {
    details.push(`Brand: ${product.brand}`);
  }
  
  return `${baseMessage}\n\n${details.join('\n')}\n\nPlease share more details.`;
}

export function openWhatsApp(phoneNumber: string, message: string) {
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
}

export function generateBillWhatsAppMessage(bill: any) {
  const message = [
    `📋 *Bill Details*`,
    `Bill No: ${bill.billNumber}`,
    `Customer: ${bill.customerName}`,
    `Total: ₹${bill.grandTotal}`,
    ``,
    `*Items:*`,
    ...bill.items.map((item: any) => 
      `• ${item.productName} (${item.quantity}x) - ₹${item.total}`
    ),
    ``,
    `Thank you for your business! 🙏`
  ].join('\n');
  
  return message;
}