import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useAppStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Plus,
  MoreHorizontal,
  Calendar,
  Flag,
  User,
  Clock,
  ChevronDown,
  ChevronRight,
  Filter,
  Search
} from 'lucide-react';
import { cn } from '@/lib/utils';

const KANBAN_COLUMNS = [
  {
    id: 'backlog',
    title: 'Backlog',
    color: 'bg-gray-100 dark:bg-gray-800',
    textColor: 'text-gray-700 dark:text-gray-300',
    limit: null
  },
  {
    id: 'pending',
    title: 'Pendente',
    color: 'bg-blue-100 dark:bg-blue-900/20',
    textColor: 'text-blue-700 dark:text-blue-300',
    limit: null
  },
  {
    id: 'ongoing',
    title: 'Em Progresso',
    color: 'bg-yellow-100 dark:bg-yellow-900/20',
    textColor: 'text-yellow-700 dark:text-yellow-300',
    limit: 3
  },
  {
    id: 'review',
    title: 'Revisão',
    color: 'bg-purple-100 dark:bg-purple-900/20',
    textColor: 'text-purple-700 dark:text-purple-300',
    limit: 5
  },
  {
    id: 'challenge',
    title: 'Desafio',
    color: 'bg-orange-100 dark:bg-orange-900/20',
    textColor: 'text-orange-700 dark:text-orange-300',
    limit: 2
  },
  {
    id: 'done',
    title: 'Concluído',
    color: 'bg-green-100 dark:bg-green-900/20',
    textColor: 'text-green-700 dark:text-green-300',
    limit: null
  }
];

const PRIORITY_COLORS = {
  1: 'bg-gray-500',
  2: 'bg-blue-500',
  3: 'bg-yellow-500',
  4: 'bg-orange-500',
  5: 'bg-red-500'
};

const TYPE_COLORS = {
  research: 'bg-blue-600',
  base: 'bg-green-600',
  form: 'bg-purple-600',
  deliverable: 'bg-orange-600',
  challenge: 'bg-red-600'
};

export function KanbanBoard() {
  const { tasks, updateTask, projects } = useAppStore();
  const [expandedProjects, setExpandedProjects] = useState(new Set());
  const [filters, setFilters] = useState({
    project: 'all',
    assignee: 'all',
    priority: 'all',
    search: ''
  });
  const [groupBy, setGroupBy] = useState('status'); // status, project, assignee

  // Filtrar tarefas baseado nos filtros ativos
  const filteredTasks = tasks.filter(task => {
    if (filters.project !== 'all' && task.project_id !== filters.project) return false;
    if (filters.priority !== 'all') {
      const priorityRange = {
        'high': [4, 5],
        'medium': [3],
        'low': [1, 2]
      };
      if (!priorityRange[filters.priority]?.includes(task.priority)) return false;
    }
    if (filters.search && !task.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  // Agrupar tarefas por coluna
  const tasksByColumn = KANBAN_COLUMNS.reduce((acc, column) => {
    acc[column.id] = filteredTasks.filter(task => task.status === column.id);
    return acc;
  }, {});

  // Agrupar tarefas por projeto dentro de cada coluna
  const tasksByProjectAndColumn = {};
  KANBAN_COLUMNS.forEach(column => {
    tasksByProjectAndColumn[column.id] = {};
    
    tasksByColumn[column.id].forEach(task => {
      const projectId = task.project_id || 'no-project';
      if (!tasksByProjectAndColumn[column.id][projectId]) {
        tasksByProjectAndColumn[column.id][projectId] = [];
      }
      tasksByProjectAndColumn[column.id][projectId].push(task);
    });
  });

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const taskId = draggableId;
    const newStatus = destination.droppableId;

    // Verificar limite da coluna
    const targetColumn = KANBAN_COLUMNS.find(col => col.id === newStatus);
    if (targetColumn.limit && tasksByColumn[newStatus].length >= targetColumn.limit) {
      // Mostrar notificação de limite excedido
      console.warn(`Limite de ${targetColumn.limit} tarefas atingido para ${targetColumn.title}`);
      return;
    }

    updateTask(taskId, { status: newStatus });
  };

  const toggleProjectExpansion = (projectId) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const getProjectName = (projectId) => {
    if (!projectId) return 'Sem Projeto';
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Projeto Desconhecido';
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return null;
    const date = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { text: `${Math.abs(diffDays)}d atraso`, color: 'text-red-600' };
    if (diffDays === 0) return { text: 'Hoje', color: 'text-orange-600' };
    if (diffDays === 1) return { text: 'Amanhã', color: 'text-yellow-600' };
    if (diffDays <= 7) return { text: `${diffDays}d`, color: 'text-blue-600' };
    
    return { text: date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), color: 'text-gray-600' };
  };

  const TaskCard = ({ task, index }) => (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            "mb-3 transition-all duration-200",
            snapshot.isDragging && "rotate-2 scale-105"
          )}
        >
          <Card className={cn(
            "cursor-pointer hover:shadow-md transition-shadow",
            snapshot.isDragging && "shadow-lg ring-2 ring-primary/20"
          )}>
            <CardContent className="p-4">
              <div className="space-y-3">
                {/* Header com prioridade e tipo */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div 
                      className={cn(
                        "w-3 h-3 rounded-full",
                        PRIORITY_COLORS[task.priority] || PRIORITY_COLORS[3]
                      )}
                      title={`Prioridade ${task.priority}`}
                    />
                    <Badge 
                      variant="secondary" 
                      className={cn(
                        "text-xs text-white",
                        TYPE_COLORS[task.type] || TYPE_COLORS.form
                      )}
                    >
                      {task.type}
                    </Badge>
                  </div>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <MoreHorizontal className="h-3 w-3" />
                  </Button>
                </div>

                {/* Título */}
                <h4 className="font-medium text-sm leading-tight line-clamp-2">
                  {task.title}
                </h4>

                {/* Descrição */}
                {task.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {task.description}
                  </p>
                )}

                {/* Tags */}
                {task.tags && task.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {task.tags.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs px-1 py-0">
                        {tag}
                      </Badge>
                    ))}
                    {task.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs px-1 py-0">
                        +{task.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}

                {/* Footer com data e assignee */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {task.due_date && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span className={formatDueDate(task.due_date)?.color}>
                          {formatDueDate(task.due_date)?.text}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {task.assignee && (
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {task.assignee.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Draggable>
  );

  const ProjectGroup = ({ projectId, tasks, columnId }) => {
    const isExpanded = expandedProjects.has(`${columnId}-${projectId}`);
    const projectName = getProjectName(projectId);
    
    return (
      <div className="mb-4">
        <button
          onClick={() => toggleProjectExpansion(`${columnId}-${projectId}`)}
          className="flex items-center gap-2 w-full p-2 text-left hover:bg-muted/50 rounded-md transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          <span className="font-medium text-sm">{projectName}</span>
          <Badge variant="secondary" className="ml-auto">
            {tasks.length}
          </Badge>
        </button>
        
        {isExpanded && (
          <div className="mt-2 pl-6">
            {tasks.map((task, index) => (
              <TaskCard key={task.id} task={task} index={index} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header com filtros */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Kanban Board</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar tarefas..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-9 pr-4 py-2 border rounded-md bg-background text-sm w-64"
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
            className="px-3 py-2 border rounded-md bg-background text-sm"
          >
            <option value="status">Agrupar por Status</option>
            <option value="project">Agrupar por Projeto</option>
            <option value="assignee">Agrupar por Responsável</option>
          </select>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Nova Tarefa
          </Button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-hidden">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="h-full overflow-x-auto">
            <div className="flex gap-6 p-6 min-w-max">
              {KANBAN_COLUMNS.map(column => (
                <div key={column.id} className="w-80 flex-shrink-0">
                  <div className={cn(
                    "rounded-lg p-4 h-full flex flex-col",
                    column.color
                  )}>
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <h3 className={cn("font-semibold", column.textColor)}>
                          {column.title}
                        </h3>
                        <Badge variant="secondary" className="bg-white/80">
                          {tasksByColumn[column.id].length}
                          {column.limit && `/${column.limit}`}
                        </Badge>
                      </div>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Column Content */}
                    <Droppable droppableId={column.id}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={cn(
                            "flex-1 min-h-32 rounded-md transition-colors",
                            snapshot.isDraggingOver && "bg-white/20"
                          )}
                        >
                          {groupBy === 'project' ? (
                            // Agrupado por projeto
                            Object.entries(tasksByProjectAndColumn[column.id]).map(([projectId, projectTasks]) => (
                              <ProjectGroup
                                key={projectId}
                                projectId={projectId}
                                tasks={projectTasks}
                                columnId={column.id}
                              />
                            ))
                          ) : (
                            // Lista simples
                            tasksByColumn[column.id].map((task, index) => (
                              <TaskCard key={task.id} task={task} index={index} />
                            ))
                          )}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </DragDropContext>
      </div>
    </div>
  );
}
