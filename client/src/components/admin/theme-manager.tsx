import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFestivalThemeSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { FestivalTheme } from "@shared/schema";

const themeFormSchema = insertFestivalThemeSchema.extend({
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    background: z.string(),
  }),
});

type ThemeFormData = z.infer<typeof themeFormSchema>;

export default function ThemeManager() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTheme, setEditingTheme] = useState<FestivalTheme | null>(null);

  // Fetch themes
  const { data: themes = [], isLoading } = useQuery<FestivalTheme[]>({
    queryKey: ["/api/admin/themes"],
  });

  const activeTheme = themes.find(theme => theme.isActive);

  const themeForm = useForm<ThemeFormData>({
    resolver: zodResolver(themeFormSchema),
    defaultValues: {
      name: "",
      displayName: "",
      description: "",
      colors: {
        primary: "#ea580c",
        secondary: "#dc2626",
        accent: "#f59e0b",
        background: "#ffffff",
      },
      patterns: [],
      isActive: false,
      isDefault: false,
    },
  });

  // Mutations
  const createThemeMutation = useMutation({
    mutationFn: async (data: ThemeFormData) => {
      const response = await apiRequest("POST", "/api/admin/themes", data);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Theme created successfully" });
      setIsDialogOpen(false);
      themeForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/themes"] });
    },
    onError: () => {
      toast({ title: "Failed to create theme", variant: "destructive" });
    },
  });

  const activateThemeMutation = useMutation({
    mutationFn: async (themeId: string) => {
      await apiRequest("PUT", `/api/admin/themes/${themeId}/activate`);
    },
    onSuccess: () => {
      toast({ title: "Theme activated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/themes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/themes/active"] });
    },
    onError: () => {
      toast({ title: "Failed to activate theme", variant: "destructive" });
    },
  });

  const handleEditTheme = (theme: FestivalTheme) => {
    setEditingTheme(theme);
    themeForm.reset({
      name: theme.name,
      displayName: theme.displayName,
      description: theme.description || "",
      colors: theme.colors,
      patterns: theme.patterns,
      isActive: theme.isActive,
      isDefault: theme.isDefault,
    });
    setIsDialogOpen(true);
  };

  const onSubmitTheme = (data: ThemeFormData) => {
    if (editingTheme) {
      // Update functionality would go here
      toast({ title: "Theme editing not implemented yet" });
    } else {
      createThemeMutation.mutate(data);
    }
  };

  const predefinedThemes = [
    {
      name: "diwali",
      displayName: "Diwali Theme",
      description: "Festival of Lights",
      colors: {
        primary: "#ea580c",
        secondary: "#dc2626", 
        accent: "#f59e0b",
        background: "#ffffff",
      },
      emoji: "🪔",
    },
    {
      name: "dussehra",
      displayName: "Dussehra Theme",
      description: "Victory of Good over Evil",
      colors: {
        primary: "#dc2626",
        secondary: "#7c2d12",
        accent: "#f59e0b",
        background: "#ffffff",
      },
      emoji: "🏹",
    },
    {
      name: "holi",
      displayName: "Holi Theme",
      description: "Festival of Colors",
      colors: {
        primary: "#ec4899",
        secondary: "#db2777",
        accent: "#7c3aed",
        background: "#ffffff",
      },
      emoji: "🌈",
    },
    {
      name: "navratri",
      displayName: "Navratri Theme",
      description: "Nine Nights Festival",
      colors: {
        primary: "#7c3aed",
        secondary: "#6b21a8",
        accent: "#f59e0b",
        background: "#ffffff",
      },
      emoji: "🕺",
    },
    {
      name: "default",
      displayName: "Default Theme",
      description: "Standard Professional",
      colors: {
        primary: "#2563eb",
        secondary: "#1e40af",
        accent: "#6b7280",
        background: "#ffffff",
      },
      emoji: "⚡",
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Festival Theme Management</h1>
          <p className="text-gray-600">Configure themes for different Indian festivals and celebrations</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-theme">
              <i className="fas fa-plus mr-2"></i>Create Custom Theme
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingTheme ? "Edit Theme" : "Create New Theme"}</DialogTitle>
              <DialogDescription>
                {editingTheme ? "Update theme settings" : "Design a custom festival theme"}
              </DialogDescription>
            </DialogHeader>
            <Form {...themeForm}>
              <form onSubmit={themeForm.handleSubmit(onSubmitTheme)} className="space-y-4">
                <FormField
                  control={themeForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Theme Name</FormLabel>
                      <FormControl>
                        <Input placeholder="theme-name" {...field} data-testid="input-theme-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={themeForm.control}
                  name="displayName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Display Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Beautiful Theme Name" {...field} data-testid="input-theme-display-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={themeForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Theme description" {...field} data-testid="textarea-theme-description" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Color Inputs */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={themeForm.control}
                    name="colors.primary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Color</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <Input type="color" {...field} className="w-12 h-10" data-testid="input-primary-color" />
                            <Input {...field} placeholder="#ea580c" className="flex-1" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={themeForm.control}
                    name="colors.secondary"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Secondary Color</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <Input type="color" {...field} className="w-12 h-10" data-testid="input-secondary-color" />
                            <Input {...field} placeholder="#dc2626" className="flex-1" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={themeForm.control}
                    name="colors.accent"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Accent Color</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <Input type="color" {...field} className="w-12 h-10" data-testid="input-accent-color" />
                            <Input {...field} placeholder="#f59e0b" className="flex-1" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={themeForm.control}
                    name="colors.background"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Background Color</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            <Input type="color" {...field} className="w-12 h-10" data-testid="input-background-color" />
                            <Input {...field} placeholder="#ffffff" className="flex-1" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setEditingTheme(null);
                      themeForm.reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createThemeMutation.isPending}
                    data-testid="button-save-theme"
                  >
                    {editingTheme ? "Update" : "Create"} Theme
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Current Active Theme */}
      {activeTheme && (
        <Card className="border-orange-300 bg-gradient-to-r from-festival-orange to-festival-gold text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold" data-testid="text-active-theme-name">
                  🎆 Currently Active: {activeTheme.displayName}
                </h3>
                <p className="text-orange-100">{activeTheme.description}</p>
              </div>
              <Badge variant="secondary" className="bg-white text-orange-600">
                Active
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Themes */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {predefinedThemes.map((predefinedTheme) => {
          const existingTheme = themes.find(t => t.name === predefinedTheme.name);
          const isActive = existingTheme?.isActive || false;

          return (
            <Card 
              key={predefinedTheme.name} 
              className={`${isActive ? 'border-orange-300 ring-2 ring-orange-200' : 'border-gray-200'} overflow-hidden`}
            >
              <div 
                className="h-16 p-4 text-white font-bold text-lg flex items-center"
                style={{ backgroundColor: predefinedTheme.colors.primary }}
              >
                <span className="text-2xl mr-3">{predefinedTheme.emoji}</span>
                {predefinedTheme.displayName}
              </div>
              <CardContent className="p-4">
                <p className="text-gray-600 mb-4 text-sm">{predefinedTheme.description}</p>
                
                {/* Color Palette */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span>Primary:</span>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: predefinedTheme.colors.primary }}
                      ></div>
                      <code className="text-xs">{predefinedTheme.colors.primary}</code>
                    </div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Accent:</span>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: predefinedTheme.colors.accent }}
                      ></div>
                      <code className="text-xs">{predefinedTheme.colors.accent}</code>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  {existingTheme ? (
                    <>
                      {isActive ? (
                        <Badge variant="default" className="flex-1 justify-center">
                          Active Theme
                        </Badge>
                      ) : (
                        <Button 
                          className="flex-1"
                          onClick={() => activateThemeMutation.mutate(existingTheme.id)}
                          disabled={activateThemeMutation.isPending}
                          data-testid={`button-activate-${predefinedTheme.name}`}
                        >
                          Activate
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditTheme(existingTheme)}
                        data-testid={`button-edit-${predefinedTheme.name}`}
                      >
                        <i className="fas fa-edit"></i>
                      </Button>
                    </>
                  ) : (
                    <Button 
                      className="flex-1"
                      onClick={() => {
                        themeForm.reset({
                          ...predefinedTheme,
                          patterns: [],
                          isActive: false,
                          isDefault: predefinedTheme.name === 'default',
                        });
                        setIsDialogOpen(true);
                      }}
                      data-testid={`button-install-${predefinedTheme.name}`}
                    >
                      Install Theme
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {/* Custom Create Theme Card */}
        <Card className="border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
          <CardContent className="p-8 text-center">
            <i className="fas fa-plus-circle text-4xl text-gray-400 mb-4"></i>
            <h3 className="font-bold text-gray-600 mb-2">Create New Theme</h3>
            <p className="text-gray-500 text-sm mb-4">Design custom festival theme</p>
            <Button 
              onClick={() => setIsDialogOpen(true)}
              data-testid="button-create-custom-theme"
            >
              Create Theme
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Custom Themes Section */}
      {themes.filter(theme => !predefinedThemes.some(pt => pt.name === theme.name)).length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Custom Themes</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {themes
              .filter(theme => !predefinedThemes.some(pt => pt.name === theme.name))
              .map((theme) => (
                <Card key={theme.id} className={theme.isActive ? 'border-orange-300' : 'border-gray-200'}>
                  <div 
                    className="h-16 p-4 text-white font-bold text-lg flex items-center"
                    style={{ backgroundColor: theme.colors.primary }}
                  >
                    {theme.displayName}
                  </div>
                  <CardContent className="p-4">
                    <p className="text-gray-600 mb-4 text-sm">{theme.description}</p>
                    <div className="flex gap-2">
                      {theme.isActive ? (
                        <Badge variant="default" className="flex-1 justify-center">
                          Active Theme
                        </Badge>
                      ) : (
                        <Button 
                          className="flex-1"
                          onClick={() => activateThemeMutation.mutate(theme.id)}
                          disabled={activateThemeMutation.isPending}
                          data-testid={`button-activate-custom-${theme.id}`}
                        >
                          Activate
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditTheme(theme)}
                        data-testid={`button-edit-custom-${theme.id}`}
                      >
                        <i className="fas fa-edit"></i>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      )}

      {/* Theme Scheduler Section */}
      <Card>
        <CardHeader>
          <CardTitle>Theme Scheduler (Coming Soon)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600 mb-4">Automatically activate themes for upcoming festivals</p>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
              <div className="flex items-center space-x-4">
                <div className="w-4 h-4 bg-festival-orange rounded-full"></div>
                <div>
                  <p className="font-medium">Diwali Theme</p>
                  <p className="text-sm text-gray-600">November 12, 2024</p>
                </div>
              </div>
              <Badge variant="secondary">Scheduled</Badge>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
              <div className="flex items-center space-x-4">
                <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                <div>
                  <p className="font-medium">Christmas Theme</p>
                  <p className="text-sm text-gray-600">December 25, 2024</p>
                </div>
              </div>
              <Badge variant="secondary">Scheduled</Badge>
            </div>
          </div>
          
          <Button 
            variant="outline" 
            className="mt-4" 
            disabled
            data-testid="button-manage-schedule"
          >
            <i className="fas fa-calendar-plus mr-2"></i>
            Manage Schedule (Coming Soon)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
