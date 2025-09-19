import React from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { 
  Menu, 
  Moon, 
  Sun, 
  Bot, 
  Search,
  Bell,
  Settings,
  User
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Header() {
  const { 
    darkMode, 
    sidebarOpen, 
    jarvisOpen,
    currentView,
    user,
    toggleDarkMode, 
    toggleSidebar, 
    toggleJarvis 
  } = useAppStore();

  const viewTitles = {
    dashboard: 'Dashboard',
    kanban: 'Kanban',
    timeline: 'Timeline',
    blocks: 'Blocos Repetitivos'
  };

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between h-full px-6">
        {/* Lado Esquerdo */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="p-2"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold">
              {viewTitles[currentView] || 'Day One-Task'}
            </h1>
            {user && (
              <span className="text-sm text-muted-foreground">
                • {user.name}
              </span>
            )}
          </div>
        </div>

        {/* Centro - Barra de Pesquisa */}
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Pesquisar tarefas, projetos..."
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
            />
          </div>
        </div>

        {/* Lado Direito */}
        <div className="flex items-center gap-2">
          {/* Notificações */}
          <Button variant="ghost" size="sm" className="p-2">
            <Bell className="h-5 w-5" />
          </Button>

          {/* Toggle Dark Mode */}
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleDarkMode}
            className="p-2"
          >
            {darkMode ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>

          {/* Jarvis Toggle */}
          <Button
            variant={jarvisOpen ? "default" : "ghost"}
            size="sm"
            onClick={toggleJarvis}
            className={cn(
              "p-2 transition-all duration-200",
              jarvisOpen && "bg-primary text-primary-foreground"
            )}
          >
            <Bot className="h-5 w-5" />
          </Button>

          {/* Configurações */}
          <Button variant="ghost" size="sm" className="p-2">
            <Settings className="h-5 w-5" />
          </Button>

          {/* Perfil do Usuário */}
          <Button variant="ghost" size="sm" className="p-2">
            <User className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
