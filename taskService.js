// Serviço para gerenciamento de tarefas e projetos

import { v4 as uuidv4 } from 'uuid';

class TaskService {
  constructor() {
    this.storageKey = 'day-one-task-data';
  }

  // Operações de Tarefas
  createTask(taskData) {
    const task = {
      id: uuidv4(),
      ...taskData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    return task;
  }

  updateTask(taskId, updates) {
    const updatedTask = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    return updatedTask;
  }

  deleteTask(taskId) {
    // Implementar lógica de exclusão
    return { success: true, taskId };
  }

  // Operações de Projetos
  createProject(projectData) {
    const project = {
      id: uuidv4(),
      ...projectData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    return project;
  }

  updateProject(projectId, updates) {
    const updatedProject = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    return updatedProject;
  }

  // Análises e Estatísticas
  getTaskStatistics(tasks) {
    const stats = {
      total: tasks.length,
      completed: tasks.filter(t => t.status === 'done').length,
      inProgress: tasks.filter(t => t.status === 'ongoing').length,
      pending: tasks.filter(t => t.status === 'pending').length,
      challenge: tasks.filter(t => t.status === 'challenge').length,
      review: tasks.filter(t => t.status === 'review').length,
      backlog: tasks.filter(t => t.status === 'backlog').length,
      overdue: this.getOverdueTasks(tasks).length
    };

    stats.completionRate = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
    
    return stats;
  }

  getOverdueTasks(tasks) {
    const now = new Date();
    return tasks.filter(task => 
      task.due_date && 
      new Date(task.due_date) < now && 
      task.status !== 'done'
    );
  }

  getTasksByDate(tasks, date) {
    const targetDate = new Date(date).toISOString().split('T')[0];
    return tasks.filter(task => 
      task.due_date && task.due_date.startsWith(targetDate)
    );
  }

  getTasksByProject(tasks, projectId) {
    return tasks.filter(task => task.project_id === projectId);
  }

  getTasksByPriority(tasks, minPriority = 4) {
    return tasks.filter(task => task.priority >= minPriority);
  }

  // Filtros e Ordenação
  filterTasks(tasks, filters) {
    let filteredTasks = [...tasks];

    if (filters.status && filters.status !== 'all') {
      filteredTasks = filteredTasks.filter(task => task.status === filters.status);
    }

    if (filters.priority && filters.priority !== 'all') {
      const priorityMap = {
        'high': [4, 5],
        'medium': [3],
        'low': [1, 2]
      };
      const priorityRange = priorityMap[filters.priority];
      if (priorityRange) {
        filteredTasks = filteredTasks.filter(task => 
          priorityRange.includes(task.priority)
        );
      }
    }

    if (filters.tags && filters.tags.length > 0) {
      filteredTasks = filteredTasks.filter(task =>
        filters.tags.some(tag => task.tags.includes(tag))
      );
    }

    if (filters.project_id) {
      filteredTasks = filteredTasks.filter(task => 
        task.project_id === filters.project_id
      );
    }

    if (filters.type) {
      filteredTasks = filteredTasks.filter(task => task.type === filters.type);
    }

    return filteredTasks;
  }

  sortTasks(tasks, sortBy = 'priority', order = 'desc') {
    return [...tasks].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // Tratamento especial para datas
      if (sortBy === 'due_date' || sortBy === 'created_at') {
        aValue = new Date(aValue || 0);
        bValue = new Date(bValue || 0);
      }

      if (order === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }

  // Sugestões de Produtividade
  suggestNextTask(tasks, userContext = {}) {
    const { mood, energy, currentTime } = userContext;
    const availableTasks = tasks.filter(task => 
      ['backlog', 'pending'].includes(task.status)
    );

    if (availableTasks.length === 0) {
      return null;
    }

    // Lógica de sugestão baseada em contexto
    let scoredTasks = availableTasks.map(task => {
      let score = task.priority || 1;

      // Ajustar score baseado no humor e energia
      if (mood && energy) {
        if (task.type === 'challenge' && (mood < 3 || energy < 3)) {
          score -= 2; // Evitar tarefas desafiadoras quando humor/energia baixos
        }
        
        if (task.type === 'research' && energy >= 4) {
          score += 1; // Favorecer pesquisa quando energia alta
        }
        
        if (task.type === 'deliverable' && mood >= 4) {
          score += 1; // Favorecer entregáveis quando humor bom
        }
      }

      // Ajustar score baseado na urgência
      if (task.due_date) {
        const daysUntilDue = this.getDaysUntilDue(task.due_date);
        if (daysUntilDue <= 1) score += 3;
        else if (daysUntilDue <= 3) score += 1;
      }

      return { ...task, score };
    });

    // Ordenar por score e retornar a melhor opção
    scoredTasks.sort((a, b) => b.score - a.score);
    return scoredTasks[0];
  }

  getDaysUntilDue(dueDate) {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Estimativas de Tempo
  estimateTaskDuration(task, historicalData = []) {
    // Estimativas base por tipo de tarefa (em horas)
    const baseEstimates = {
      'research': 2.5,
      'base': 3.0,
      'form': 2.0,
      'deliverable': 4.0,
      'challenge': 5.0
    };

    let estimate = baseEstimates[task.type] || 2.0;

    // Ajustar baseado na prioridade
    if (task.priority >= 4) {
      estimate *= 1.2; // Tarefas prioritárias tendem a ser mais complexas
    }

    // Ajustar baseado em dados históricos se disponíveis
    if (historicalData.length > 0) {
      const similarTasks = historicalData.filter(t => 
        t.type === task.type && t.status === 'done'
      );
      
      if (similarTasks.length > 0) {
        const avgDuration = this.calculateAverageDuration(similarTasks);
        estimate = (estimate + avgDuration) / 2; // Média entre estimativa base e histórico
      }
    }

    return Math.round(estimate * 10) / 10; // Arredondar para 1 casa decimal
  }

  calculateAverageDuration(tasks) {
    const durations = tasks.map(task => {
      if (task.completed_at && task.created_at) {
        const start = new Date(task.created_at);
        const end = new Date(task.completed_at);
        return (end - start) / (1000 * 60 * 60); // Converter para horas
      }
      return 0;
    }).filter(duration => duration > 0);

    return durations.length > 0 
      ? durations.reduce((sum, d) => sum + d, 0) / durations.length 
      : 0;
  }

  // Geração de Relatórios
  generateProductivityReport(tasks, projects, timeframe = 'week') {
    const now = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case 'day':
        startDate.setDate(now.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
    }

    const periodTasks = tasks.filter(task => 
      new Date(task.created_at) >= startDate
    );

    const completedTasks = periodTasks.filter(task => task.status === 'done');
    
    return {
      timeframe,
      period: {
        start: startDate.toISOString(),
        end: now.toISOString()
      },
      metrics: {
        tasksCreated: periodTasks.length,
        tasksCompleted: completedTasks.length,
        completionRate: periodTasks.length > 0 
          ? (completedTasks.length / periodTasks.length) * 100 
          : 0,
        averageTasksPerDay: periodTasks.length / this.getDaysBetween(startDate, now),
        productivityScore: this.calculateProductivityScore(periodTasks)
      },
      breakdown: {
        byType: this.groupTasksByType(completedTasks),
        byPriority: this.groupTasksByPriority(completedTasks),
        byProject: this.groupTasksByProject(completedTasks, projects)
      }
    };
  }

  getDaysBetween(start, end) {
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  calculateProductivityScore(tasks) {
    if (tasks.length === 0) return 0;
    
    const completed = tasks.filter(t => t.status === 'done').length;
    const overdue = this.getOverdueTasks(tasks).length;
    const highPriority = tasks.filter(t => t.priority >= 4).length;
    
    let score = (completed / tasks.length) * 100;
    score -= (overdue / tasks.length) * 20; // Penalizar tarefas atrasadas
    score += (highPriority / tasks.length) * 10; // Bonificar tarefas prioritárias
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }

  groupTasksByType(tasks) {
    return tasks.reduce((acc, task) => {
      acc[task.type] = (acc[task.type] || 0) + 1;
      return acc;
    }, {});
  }

  groupTasksByPriority(tasks) {
    return tasks.reduce((acc, task) => {
      const priority = task.priority >= 4 ? 'high' : task.priority >= 3 ? 'medium' : 'low';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {});
  }

  groupTasksByProject(tasks, projects) {
    const projectMap = projects.reduce((acc, project) => {
      acc[project.id] = project.name;
      return acc;
    }, {});

    return tasks.reduce((acc, task) => {
      const projectName = projectMap[task.project_id] || 'Sem projeto';
      acc[projectName] = (acc[projectName] || 0) + 1;
      return acc;
    }, {});
  }
}

export default new TaskService();
