import React from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard,
  Kanban,
  Clock,
  RotateCcw,
  FolderOpen,
  Plus,
  Target,
  TrendingUp,
  Calendar,
  Archive
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const { 
    sidebarOpen, 
    currentView, 
    setCurrentView,
    projects,
    currentProject 
  } = useAppStore();

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      description: 'Visão geral'
    },
    {
      id: 'kanban',
      label: 'Kanban',
      icon: Kanban,
      description: 'Quadro de tarefas'
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: Clock,
      description: 'Linha do tempo'
    },
    {
      id: 'blocks',
      label: 'Blocos',
      icon: RotateCcw,
      description: 'Tarefas repetitivas'
    }
  ];

  const quickActions = [
    {
      id: 'new-task',
      label: 'Nova Tarefa',
      icon: Plus,
      action: () => console.log('Nova tarefa')
    },
    {
      id: 'new-project',
      label: 'Novo Projeto',
      icon: FolderOpen,
      action: () => console.log('Novo projeto')
    }
  ];

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-full bg-card border-r border-border transition-all duration-300 z-40",
      sidebarOpen ? "w-64" : "w-16"
    )}>
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-16 flex items-center justify-center border-b border-border">
          {sidebarOpen ? (
            <div className="flex items-center gap-2 px-4">
              <Target className="h-8 w-8 text-primary" />
              <span className="font-bold text-lg">Day One-Task</span>
            </div>
          ) : (
            <Target className="h-8 w-8 text-primary" />
          )}
        </div>

        {/* Navegação Principal */}
        <nav className="flex-1 p-4 space-y-2">
          <div className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              
              return (
                <Button
                  key={item.id}
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-10",
                    !sidebarOpen && "justify-center px-2",
                    isActive && "bg-primary text-primary-foreground"
                  )}
                  onClick={() => setCurrentView(item.id)}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <div className="flex flex-col items-start">
                      <span className="font-medium">{item.label}</span>
                      <span className="text-xs opacity-70">{item.description}</span>
                    </div>
                  )}
                </Button>
              );
            })}
          </div>

          {/* Ações Rápidas */}
          {sidebarOpen && (
            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-medium text-muted-foreground mb-2 px-2">
                Ações Rápidas
              </h3>
              <div className="space-y-1">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Button
                      key={action.id}
                      variant="ghost"
                      className="w-full justify-start gap-3 h-9"
                      onClick={action.action}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{action.label}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Projetos */}
          {sidebarOpen && projects.length > 0 && (
            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-medium text-muted-foreground mb-2 px-2">
                Projetos Recentes
              </h3>
              <div className="space-y-1">
                {projects.slice(0, 3).map((project) => (
                  <Button
                    key={project.id}
                    variant={currentProject?.id === project.id ? "secondary" : "ghost"}
                    className="w-full justify-start gap-3 h-9 text-left"
                  >
                    <FolderOpen className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{project.name}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </nav>

        {/* Estatísticas Rápidas */}
        {sidebarOpen && (
          <div className="p-4 border-t border-border">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Hoje</span>
                <span className="font-medium">5/8 tarefas</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Esta semana</span>
                <span className="font-medium">23/30 tarefas</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: '62%' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
