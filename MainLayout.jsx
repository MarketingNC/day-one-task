import React, { useEffect } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { JarvisSidebar } from './JarvisSidebar';
import { cn } from '@/lib/utils';

export function MainLayout({ children }) {
  const { darkMode, sidebarOpen, jarvisOpen } = useAppStore();

  useEffect(() => {
    // Aplicar dark mode ao documento
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar Principal */}
      <Sidebar />
      
      {/* Conteúdo Principal */}
      <div className={cn(
        "transition-all duration-300 ease-in-out",
        sidebarOpen ? "ml-64" : "ml-16"
      )}>
        {/* Header */}
        <Header />
        
        {/* Área de Conteúdo */}
        <main className={cn(
          "min-h-[calc(100vh-4rem)] p-6 transition-all duration-300",
          jarvisOpen ? "mr-80" : "mr-0"
        )}>
          {children}
        </main>
      </div>
      
      {/* Jarvis Sidebar */}
      <JarvisSidebar />
    </div>
  );
}
