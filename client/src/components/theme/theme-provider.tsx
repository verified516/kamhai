import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { FestivalTheme } from "@shared/schema";

interface ThemeContextType {
  currentTheme: FestivalTheme | null;
  setTheme: (theme: FestivalTheme) => void;
  applyTheme: (theme: FestivalTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<FestivalTheme | null>(null);

  // Fetch active theme from API
  const { data: activeTheme } = useQuery<FestivalTheme>({
    queryKey: ["/api/themes/active"],
  });

  // Apply theme colors to CSS variables
  const applyTheme = (theme: FestivalTheme) => {
    const root = document.documentElement;
    
    // Apply festival theme colors
    root.style.setProperty('--festival-primary', theme.colors.primary);
    root.style.setProperty('--festival-secondary', theme.colors.secondary);
    root.style.setProperty('--festival-accent', theme.colors.accent);
    root.style.setProperty('--festival-background', theme.colors.background);

    // Apply specific festival colors for backward compatibility
    if (theme.name === 'diwali') {
      root.style.setProperty('--festival-orange', theme.colors.primary);
      root.style.setProperty('--festival-gold', theme.colors.accent);
      root.style.setProperty('--festival-red', theme.colors.secondary);
    } else if (theme.name === 'dussehra') {
      root.style.setProperty('--festival-red', theme.colors.primary);
      root.style.setProperty('--festival-orange', theme.colors.accent);
      root.style.setProperty('--festival-gold', theme.colors.accent);
    } else if (theme.name === 'holi') {
      root.style.setProperty('--festival-purple', theme.colors.primary);
      root.style.setProperty('--festival-red', theme.colors.secondary);
      root.style.setProperty('--festival-orange', theme.colors.accent);
      root.style.setProperty('--festival-gold', theme.colors.accent);
    } else {
      // Default theme colors
      root.style.setProperty('--festival-orange', '#ea580c');
      root.style.setProperty('--festival-gold', '#f59e0b');
      root.style.setProperty('--festival-red', '#dc2626');
      root.style.setProperty('--festival-purple', '#7c3aed');
    }

    // Update body class for theme-specific styling
    document.body.className = document.body.className.replace(/theme-\w+/g, '');
    document.body.classList.add(`theme-${theme.name}`);
    
    setCurrentTheme(theme);
  };

  const setTheme = (theme: FestivalTheme) => {
    applyTheme(theme);
  };

  // Apply active theme when it loads
  useEffect(() => {
    if (activeTheme) {
      applyTheme(activeTheme);
    }
  }, [activeTheme]);

  // Apply default theme on initial load
  useEffect(() => {
    if (!currentTheme && !activeTheme) {
      // Default Diwali theme
      const defaultTheme: FestivalTheme = {
        id: "default",
        name: "diwali",
        displayName: "Diwali Theme",
        description: "Festival of Lights",
        colors: {
          primary: "#ea580c",
          secondary: "#dc2626",
          accent: "#f59e0b",
          background: "#ffffff",
        },
        patterns: [],
        isActive: true,
        isDefault: true,
        createdAt: new Date(),
      };
      applyTheme(defaultTheme);
    }
  }, [currentTheme, activeTheme]);

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, applyTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
