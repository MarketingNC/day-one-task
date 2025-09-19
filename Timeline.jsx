import React, { useState, useEffect, useMemo } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Calendar,
  Clock,
  Filter,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Flag,
  User,
  CalendarDays,
  Target
} from 'lucide-react';
import { cn } from '@/lib/utils';

const TIME_SCALES = {
  day: { label: 'Dia', hours: 24, interval: 1 },
  week: { label: 'Semana', hours: 168, interval: 24 },
  month: { label: 'Mês', hours: 720, interval: 168 },
  quarter: { label: 'Trimestre', hours: 2160, interval: 720 }
};

const PRIORITY_COLORS = {
  1: 'border-gray-400 bg-gray-100',
  2: 'border-blue-400 bg-blue-100',
  3: 'border-yellow-400 bg-yellow-100',
  4: 'border-orange-400 bg-orange-100',
  5: 'border-red-400 bg-red-100'
};

const STATUS_COLORS = {
  backlog: 'bg-gray-500',
  pending: 'bg-blue-500',
  ongoing: 'bg-yellow-500',
  review: 'bg-purple-500',
  challenge: 'bg-orange-500',
  done: 'bg-green-500'
};

export function Timeline() {
  const { tasks, projects, updateTask } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [timeScale, setTimeScale] = useState('week');
  const [filters, setFilters] = useState({
    project: 'all',
    status: 'all',
    priority: 'all',
    assignee: 'all'
  });
  const [selectedTask, setSelectedTask] = useState(null);

  // Calcular período visível baseado na escala de tempo
  const visiblePeriod = useMemo(() => {
    const scale = TIME_SCALES[timeScale];
    const start = new Date(currentDate);
    const end = new Date(currentDate.getTime() + scale.hours * 60 * 60 * 1000);
    
    return { start, end, scale };
  }, [currentDate, timeScale]);

  // Filtrar e organizar tarefas por data
  const timelineTasks = useMemo(() => {
    const filtered = tasks.filter(task => {
      if (!task.due_date) return false;
      if (filters.project !== 'all' && task.project_id !== filters.project) return false;
      if (filters.status !== 'all' && task.status !== filters.status) return false;
      if (filters.priority !== 'all') {
        const priorityRange = {
          'high': [4, 5],
          'medium': [3],
          'low': [1, 2]
        };
        if (!priorityRange[filters.priority]?.includes(task.priority)) return false;
      }
      
      const taskDate = new Date(task.due_date);
      return taskDate >= visiblePeriod.start && taskDate <= visiblePeriod.end;
    });

    // Agrupar por data
    const grouped = {};
    filtered.forEach(task => {
      const dateKey = new Date(task.due_date).toISOString().split('T')[0];
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(task);
    });

    // Ordenar tarefas dentro de cada dia por prioridade e horário
    Object.keys(grouped).forEach(dateKey => {
      grouped[dateKey].sort((a, b) => {
        if (a.priority !== b.priority) return b.priority - a.priority;
        return new Date(a.due_date) - new Date(b.due_date);
      });
    });

    return grouped;
  }, [tasks, filters, visiblePeriod]);

  // Gerar grid de tempo
  const timeGrid = useMemo(() => {
    const grid = [];
    const { start, end, scale } = visiblePeriod;
    
    if (timeScale === 'day') {
      // Horas do dia
      for (let hour = 0; hour < 24; hour++) {
        const time = new Date(start);
        time.setHours(hour, 0, 0, 0);
        grid.push({
          time,
          label: `${hour.toString().padStart(2, '0')}:00`,
          isNow: isCurrentHour(time)
        });
      }
    } else if (timeScale === 'week') {
      // Dias da semana
      for (let day = 0; day < 7; day++) {
        const time = new Date(start.getTime() + day * 24 * 60 * 60 * 1000);
        grid.push({
          time,
          label: time.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
          isNow: isToday(time)
        });
      }
    } else if (timeScale === 'month') {
      // Semanas do mês
      const weeksInMonth = Math.ceil((end - start) / (7 * 24 * 60 * 60 * 1000));
      for (let week = 0; week < weeksInMonth; week++) {
        const time = new Date(start.getTime() + week * 7 * 24 * 60 * 60 * 1000);
        grid.push({
          time,
          label: `Sem ${week + 1}`,
          isNow: isCurrentWeek(time)
        });
      }
    } else {
      // Meses do trimestre
      for (let month = 0; month < 3; month++) {
        const time = new Date(start);
        time.setMonth(time.getMonth() + month);
        grid.push({
          time,
          label: time.toLocaleDateString('pt-BR', { month: 'short' }),
          isNow: isCurrentMonth(time)
        });
      }
    }
    
    return grid;
  }, [visiblePeriod, timeScale]);

  const isCurrentHour = (time) => {
    const now = new Date();
    return time.getHours() === now.getHours() && isToday(time);
  };

  const isToday = (time) => {
    const now = new Date();
    return time.toDateString() === now.toDateString();
  };

  const isCurrentWeek = (time) => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    
    return time >= weekStart && time <= weekEnd;
  };

  const isCurrentMonth = (time) => {
    const now = new Date();
    return time.getMonth() === now.getMonth() && time.getFullYear() === now.getFullYear();
  };

  const navigateTime = (direction) => {
    const scale = TIME_SCALES[timeScale];
    const offset = direction === 'prev' ? -scale.hours : scale.hours;
    const newDate = new Date(currentDate.getTime() + offset * 60 * 60 * 1000);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getProjectName = (projectId) => {
    if (!projectId) return 'Sem Projeto';
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Projeto Desconhecido';
  };

  const formatTaskTime = (dueDate) => {
    const date = new Date(dueDate);
    if (timeScale === 'day') {
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const getTaskPosition = (task) => {
    const taskDate = new Date(task.due_date);
    const { start, end } = visiblePeriod;
    const totalDuration = end - start;
    const taskOffset = taskDate - start;
    const position = (taskOffset / totalDuration) * 100;
    
    return Math.max(0, Math.min(100, position));
  };

  const TaskCard = ({ task, style = {} }) => (
    <div
      style={style}
      className={cn(
        "absolute top-0 min-w-48 p-2 rounded-md border-l-4 cursor-pointer transition-all hover:shadow-md hover:scale-105",
        PRIORITY_COLORS[task.priority] || PRIORITY_COLORS[3],
        selectedTask?.id === task.id && "ring-2 ring-primary"
      )}
      onClick={() => setSelectedTask(task)}
    >
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <Badge 
            variant="secondary" 
            className={cn("text-xs text-white", STATUS_COLORS[task.status])}
          >
            {task.status}
          </Badge>
          <span className="text-xs text-muted-foreground">
            {formatTaskTime(task.due_date)}
          </span>
        </div>
        
        <h4 className="font-medium text-sm line-clamp-2">
          {task.title}
        </h4>
        
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{getProjectName(task.project_id)}</span>
          {task.assignee && (
            <Avatar className="h-4 w-4">
              <AvatarFallback className="text-xs">
                {task.assignee.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Timeline</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateTime('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Hoje
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateTime('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="text-lg font-medium">
            {timeScale === 'day' && currentDate.toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
            {timeScale === 'week' && `Semana de ${currentDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`}
            {timeScale === 'month' && currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            {timeScale === 'quarter' && `Q${Math.floor(currentDate.getMonth() / 3) + 1} ${currentDate.getFullYear()}`}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center border rounded-md">
            {Object.entries(TIME_SCALES).map(([key, scale]) => (
              <Button
                key={key}
                variant={timeScale === key ? "default" : "ghost"}
                size="sm"
                onClick={() => setTimeScale(key)}
                className="rounded-none first:rounded-l-md last:rounded-r-md"
              >
                {scale.label}
              </Button>
            ))}
          </div>
          
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </Button>
          
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nova Tarefa
          </Button>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full flex">
          {/* Sidebar com informações */}
          <div className="w-64 border-r bg-muted/30 p-4 space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Resumo do Período</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total de Tarefas:</span>
                  <span className="font-medium">
                    {Object.values(timelineTasks).flat().length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Concluídas:</span>
                  <span className="font-medium text-green-600">
                    {Object.values(timelineTasks).flat().filter(t => t.status === 'done').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Em Progresso:</span>
                  <span className="font-medium text-yellow-600">
                    {Object.values(timelineTasks).flat().filter(t => t.status === 'ongoing').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Atrasadas:</span>
                  <span className="font-medium text-red-600">
                    {Object.values(timelineTasks).flat().filter(t => 
                      new Date(t.due_date) < new Date() && t.status !== 'done'
                    ).length}
                  </span>
                </div>
              </div>
            </div>

            {/* Filtros */}
            <div>
              <h3 className="font-semibold mb-2">Filtros</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-muted-foreground">Projeto</label>
                  <select 
                    value={filters.project}
                    onChange={(e) => setFilters(prev => ({ ...prev, project: e.target.value }))}
                    className="w-full p-1 border rounded text-sm bg-background"
                  >
                    <option value="all">Todos os Projetos</option>
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="text-xs text-muted-foreground">Status</label>
                  <select 
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full p-1 border rounded text-sm bg-background"
                  >
                    <option value="all">Todos os Status</option>
                    <option value="backlog">Backlog</option>
                    <option value="pending">Pendente</option>
                    <option value="ongoing">Em Progresso</option>
                    <option value="review">Revisão</option>
                    <option value="challenge">Desafio</option>
                    <option value="done">Concluído</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-xs text-muted-foreground">Prioridade</label>
                  <select 
                    value={filters.priority}
                    onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full p-1 border rounded text-sm bg-background"
                  >
                    <option value="all">Todas as Prioridades</option>
                    <option value="high">Alta (4-5)</option>
                    <option value="medium">Média (3)</option>
                    <option value="low">Baixa (1-2)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Legenda */}
            <div>
              <h3 className="font-semibold mb-2">Legenda</h3>
              <div className="space-y-1 text-xs">
                {Object.entries(STATUS_COLORS).map(([status, color]) => (
                  <div key={status} className="flex items-center gap-2">
                    <div className={cn("w-3 h-3 rounded", color)} />
                    <span className="capitalize">{status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timeline Grid */}
          <div className="flex-1 overflow-auto">
            <div className="relative min-h-full">
              {/* Time Header */}
              <div className="sticky top-0 z-10 bg-background border-b">
                <div className="flex h-12">
                  {timeGrid.map((slot, index) => (
                    <div
                      key={index}
                      className={cn(
                        "flex-1 flex items-center justify-center border-r text-sm font-medium",
                        slot.isNow && "bg-primary/10 text-primary"
                      )}
                    >
                      {slot.label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Timeline Content */}
              <div className="relative" style={{ minHeight: '600px' }}>
                {/* Grid Lines */}
                <div className="absolute inset-0 flex">
                  {timeGrid.map((_, index) => (
                    <div
                      key={index}
                      className="flex-1 border-r border-muted/50"
                    />
                  ))}
                </div>

                {/* Current Time Indicator */}
                {timeScale === 'day' && (
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20"
                    style={{
                      left: `${(new Date().getHours() / 24) * 100}%`
                    }}
                  >
                    <div className="absolute -top-1 -left-1 w-3 h-3 bg-red-500 rounded-full" />
                  </div>
                )}

                {/* Tasks */}
                <div className="absolute inset-0 p-4">
                  {Object.entries(timelineTasks).map(([dateKey, dayTasks]) => {
                    return dayTasks.map((task, taskIndex) => {
                      const position = getTaskPosition(task);
                      const height = 60; // Altura base do card
                      const top = taskIndex * (height + 8); // Espaçamento entre cards
                      
                      return (
                        <TaskCard
                          key={task.id}
                          task={task}
                          style={{
                            left: `${position}%`,
                            top: `${top}px`,
                            height: `${height}px`,
                            zIndex: selectedTask?.id === task.id ? 30 : 10
                          }}
                        />
                      );
                    });
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-96 max-h-96 overflow-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{selectedTask.title}</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedTask(null)}
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={cn("text-white", STATUS_COLORS[selectedTask.status])}>
                  {selectedTask.status}
                </Badge>
                <Badge variant="outline">
                  Prioridade {selectedTask.priority}
                </Badge>
              </div>
              
              {selectedTask.description && (
                <p className="text-sm text-muted-foreground">
                  {selectedTask.description}
                </p>
              )}
              
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Vencimento: {new Date(selectedTask.due_date).toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  <span>Projeto: {getProjectName(selectedTask.project_id)}</span>
                </div>
                {selectedTask.assignee && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>Responsável: {selectedTask.assignee}</span>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button size="sm" className="flex-1">
                  Editar
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  Marcar como Concluída
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
