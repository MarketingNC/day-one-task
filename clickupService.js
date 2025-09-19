// Serviço para integração com ClickUp

class ClickUpService {
  constructor() {
    this.apiToken = import.meta.env.VITE_CLICKUP_API_TOKEN;
    this.baseURL = 'https://api.clickup.com/api/v2';
    this.teamId = null;
    this.workspaces = [];
  }

  async initialize() {
    try {
      if (!this.apiToken) {
        console.log('ClickUp: Usando modo simulado (token não configurado)');
        return true;
      }

      // Buscar informações do usuário e workspaces
      const userInfo = await this.getCurrentUser();
      if (userInfo.success) {
        this.teamId = userInfo.user.teams?.[0]?.id;
        await this.getWorkspaces();
      }

      return true;
    } catch (error) {
      console.error('Erro ao inicializar ClickUp:', error);
      return false;
    }
  }

  async makeRequest(endpoint, method = 'GET', data = null) {
    try {
      if (!this.apiToken) {
        // Retornar dados simulados
        return this.getMockResponse(endpoint, method, data);
      }

      const config = {
        method,
        headers: {
          'Authorization': this.apiToken,
          'Content-Type': 'application/json'
        }
      };

      if (data && (method === 'POST' || method === 'PUT')) {
        config.body = JSON.stringify(data);
      }

      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      
      if (!response.ok) {
        throw new Error(`ClickUp API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição ClickUp:', error);
      return this.getMockResponse(endpoint, method, data);
    }
  }

  getMockResponse(endpoint, method, data) {
    // Simular respostas da API do ClickUp para desenvolvimento
    if (endpoint === '/user') {
      return {
        success: true,
        user: {
          id: 'mock-user-123',
          username: 'usuario_demo',
          email: 'demo@dayonetask.com',
          teams: [{ id: 'mock-team-456', name: 'Equipe Demo' }]
        }
      };
    }

    if (endpoint === '/team') {
      return {
        teams: [
          { id: 'mock-team-456', name: 'Equipe Demo', color: '#7B68EE' }
        ]
      };
    }

    if (endpoint.includes('/space')) {
      return {
        spaces: [
          { 
            id: 'mock-space-789', 
            name: 'Projetos Principais',
            color: '#FF6B6B',
            private: false,
            statuses: [
              { status: 'to do', color: '#d3d3d3' },
              { status: 'in progress', color: '#4194f6' },
              { status: 'review', color: '#f9cb9c' },
              { status: 'done', color: '#6fdd8b' }
            ]
          }
        ]
      };
    }

    if (endpoint.includes('/folder')) {
      return {
        folders: [
          { id: 'mock-folder-101', name: 'Desenvolvimento', hidden: false },
          { id: 'mock-folder-102', name: 'Marketing', hidden: false }
        ]
      };
    }

    if (endpoint.includes('/list')) {
      return {
        lists: [
          { 
            id: 'mock-list-201', 
            name: 'Tarefas Urgentes',
            status: { status: 'active', color: '#FF6B6B' }
          },
          { 
            id: 'mock-list-202', 
            name: 'Backlog',
            status: { status: 'active', color: '#4ECDC4' }
          }
        ]
      };
    }

    if (endpoint.includes('/task')) {
      if (method === 'POST') {
        return {
          success: true,
          task: {
            id: 'mock-task-' + Date.now(),
            name: data.name,
            status: { status: 'to do' },
            date_created: Date.now(),
            url: 'https://app.clickup.com/t/mock-task'
          }
        };
      }

      return {
        tasks: [
          {
            id: 'mock-task-301',
            name: 'Implementar autenticação',
            description: 'Desenvolver sistema de login e registro',
            status: { status: 'in progress', color: '#4194f6' },
            priority: { priority: 'high', color: '#f50000' },
            due_date: Date.now() + 86400000, // Amanhã
            assignees: [{ username: 'dev1', email: 'dev1@empresa.com' }],
            tags: [{ name: 'backend', tag_fg: '#ffffff', tag_bg: '#FF6B6B' }],
            list: { id: 'mock-list-201', name: 'Tarefas Urgentes' },
            url: 'https://app.clickup.com/t/mock-task-301'
          },
          {
            id: 'mock-task-302',
            name: 'Design da interface',
            description: 'Criar mockups das telas principais',
            status: { status: 'to do', color: '#d3d3d3' },
            priority: { priority: 'normal', color: '#ffcc00' },
            due_date: Date.now() + 172800000, // 2 dias
            assignees: [{ username: 'designer1', email: 'designer@empresa.com' }],
            tags: [{ name: 'design', tag_fg: '#ffffff', tag_bg: '#4ECDC4' }],
            list: { id: 'mock-list-202', name: 'Backlog' },
            url: 'https://app.clickup.com/t/mock-task-302'
          }
        ]
      };
    }

    return { success: true, data: 'Mock response' };
  }

  async getCurrentUser() {
    const response = await this.makeRequest('/user');
    return response;
  }

  async getWorkspaces() {
    const response = await this.makeRequest('/team');
    this.workspaces = response.teams || [];
    return this.workspaces;
  }

  async getSpaces(teamId = null) {
    const team = teamId || this.teamId;
    if (!team) return [];

    const response = await this.makeRequest(`/team/${team}/space`);
    return response.spaces || [];
  }

  async getFolders(spaceId) {
    const response = await this.makeRequest(`/space/${spaceId}/folder`);
    return response.folders || [];
  }

  async getLists(spaceId, folderless = true) {
    let endpoint = `/space/${spaceId}/list`;
    if (folderless) {
      endpoint += '?archived=false';
    }
    
    const response = await this.makeRequest(endpoint);
    return response.lists || [];
  }

  async getTasks(listId, options = {}) {
    const params = new URLSearchParams();
    
    if (options.archived !== undefined) params.append('archived', options.archived);
    if (options.include_closed !== undefined) params.append('include_closed', options.include_closed);
    if (options.order_by) params.append('order_by', options.order_by);
    if (options.reverse !== undefined) params.append('reverse', options.reverse);
    if (options.subtasks !== undefined) params.append('subtasks', options.subtasks);
    if (options.statuses) params.append('statuses', options.statuses.join(','));
    if (options.assignees) params.append('assignees', options.assignees.join(','));
    if (options.tags) params.append('tags', options.tags.join(','));
    if (options.due_date_gt) params.append('due_date_gt', options.due_date_gt);
    if (options.due_date_lt) params.append('due_date_lt', options.due_date_lt);

    const queryString = params.toString();
    const endpoint = `/list/${listId}/task${queryString ? '?' + queryString : ''}`;
    
    const response = await this.makeRequest(endpoint);
    return response.tasks || [];
  }

  async createTask(listId, taskData) {
    const data = {
      name: taskData.name,
      description: taskData.description || '',
      assignees: taskData.assignees || [],
      tags: taskData.tags || [],
      status: taskData.status || 'to do',
      priority: taskData.priority || null,
      due_date: taskData.due_date ? new Date(taskData.due_date).getTime() : null,
      start_date: taskData.start_date ? new Date(taskData.start_date).getTime() : null,
      notify_all: taskData.notify_all || false
    };

    const response = await this.makeRequest(`/list/${listId}/task`, 'POST', data);
    return response;
  }

  async updateTask(taskId, updates) {
    const response = await this.makeRequest(`/task/${taskId}`, 'PUT', updates);
    return response;
  }

  async deleteTask(taskId) {
    const response = await this.makeRequest(`/task/${taskId}`, 'DELETE');
    return response;
  }

  // Sincronização com Day One-Task
  async syncTasksFromClickUp(listIds = []) {
    try {
      const allTasks = [];
      
      if (listIds.length === 0) {
        // Se não especificado, buscar de todos os espaços
        const spaces = await this.getSpaces();
        for (const space of spaces) {
          const lists = await this.getLists(space.id);
          listIds.push(...lists.map(list => list.id));
        }
      }

      for (const listId of listIds) {
        const tasks = await this.getTasks(listId, {
          archived: false,
          include_closed: false,
          order_by: 'due_date',
          subtasks: true
        });
        
        allTasks.push(...tasks);
      }

      return this.formatTasksForDayOneTask(allTasks);
    } catch (error) {
      console.error('Erro ao sincronizar tarefas do ClickUp:', error);
      return [];
    }
  }

  formatTasksForDayOneTask(clickupTasks) {
    return clickupTasks.map(task => ({
      id: `clickup-${task.id}`,
      title: task.name,
      description: task.description || '',
      status: this.mapClickUpStatus(task.status?.status),
      priority: this.mapClickUpPriority(task.priority?.priority),
      due_date: task.due_date ? new Date(parseInt(task.due_date)).toISOString() : null,
      created_at: new Date(parseInt(task.date_created)).toISOString(),
      updated_at: new Date(parseInt(task.date_updated || task.date_created)).toISOString(),
      tags: (task.tags || []).map(tag => tag.name),
      assignees: (task.assignees || []).map(assignee => assignee.email),
      project_id: task.list?.id || null,
      project_name: task.list?.name || 'ClickUp',
      external_url: task.url,
      source: 'clickup',
      type: this.inferTaskType(task.name, task.description, task.tags)
    }));
  }

  mapClickUpStatus(clickupStatus) {
    const statusMap = {
      'to do': 'backlog',
      'in progress': 'ongoing',
      'review': 'review',
      'done': 'done',
      'closed': 'done'
    };
    
    return statusMap[clickupStatus?.toLowerCase()] || 'backlog';
  }

  mapClickUpPriority(clickupPriority) {
    const priorityMap = {
      'urgent': 5,
      'high': 4,
      'normal': 3,
      'low': 2
    };
    
    return priorityMap[clickupPriority?.toLowerCase()] || 3;
  }

  inferTaskType(name, description, tags) {
    const text = `${name} ${description}`.toLowerCase();
    const tagNames = (tags || []).map(tag => tag.name?.toLowerCase()).join(' ');
    const fullText = `${text} ${tagNames}`;

    if (fullText.includes('pesquis') || fullText.includes('research') || fullText.includes('análise')) {
      return 'research';
    }
    if (fullText.includes('entrega') || fullText.includes('deploy') || fullText.includes('release')) {
      return 'deliverable';
    }
    if (fullText.includes('desafio') || fullText.includes('challenge') || fullText.includes('complexo')) {
      return 'challenge';
    }
    if (fullText.includes('base') || fullText.includes('fundament') || fullText.includes('estrutur')) {
      return 'base';
    }
    
    return 'form'; // Padrão
  }

  async syncTaskToClickUp(dayOneTask, listId) {
    try {
      const clickupTaskData = {
        name: dayOneTask.title,
        description: dayOneTask.description || '',
        status: this.mapDayOneTaskStatus(dayOneTask.status),
        priority: this.mapDayOneTaskPriority(dayOneTask.priority),
        due_date: dayOneTask.due_date,
        tags: dayOneTask.tags || [],
        notify_all: false
      };

      const response = await this.createTask(listId, clickupTaskData);
      return response;
    } catch (error) {
      console.error('Erro ao sincronizar tarefa para ClickUp:', error);
      return { success: false, error: error.message };
    }
  }

  mapDayOneTaskStatus(dayOneStatus) {
    const statusMap = {
      'backlog': 'to do',
      'pending': 'to do',
      'ongoing': 'in progress',
      'review': 'review',
      'challenge': 'in progress',
      'done': 'done'
    };
    
    return statusMap[dayOneStatus] || 'to do';
  }

  mapDayOneTaskPriority(dayOnePriority) {
    if (dayOnePriority >= 5) return 'urgent';
    if (dayOnePriority >= 4) return 'high';
    if (dayOnePriority >= 3) return 'normal';
    return 'low';
  }

  // Relatórios e estatísticas
  async getProjectStats(spaceId) {
    try {
      const lists = await this.getLists(spaceId);
      const stats = {
        totalLists: lists.length,
        totalTasks: 0,
        tasksByStatus: {},
        tasksByPriority: {},
        overdueTasks: 0
      };

      for (const list of lists) {
        const tasks = await this.getTasks(list.id);
        stats.totalTasks += tasks.length;

        tasks.forEach(task => {
          // Contar por status
          const status = task.status?.status || 'unknown';
          stats.tasksByStatus[status] = (stats.tasksByStatus[status] || 0) + 1;

          // Contar por prioridade
          const priority = task.priority?.priority || 'none';
          stats.tasksByPriority[priority] = (stats.tasksByPriority[priority] || 0) + 1;

          // Contar tarefas atrasadas
          if (task.due_date && parseInt(task.due_date) < Date.now() && task.status?.status !== 'done') {
            stats.overdueTasks++;
          }
        });
      }

      return stats;
    } catch (error) {
      console.error('Erro ao obter estatísticas do projeto:', error);
      return null;
    }
  }

  // Busca avançada
  async searchTasks(query, options = {}) {
    try {
      // Para modo simulado, retornar resultados filtrados
      if (!this.apiToken) {
        const mockTasks = await this.getTasks('mock-list-201');
        return mockTasks.tasks.filter(task => 
          task.name.toLowerCase().includes(query.toLowerCase()) ||
          (task.description && task.description.toLowerCase().includes(query.toLowerCase()))
        );
      }

      // Implementar busca real quando API estiver configurada
      const spaces = await this.getSpaces();
      const results = [];

      for (const space of spaces) {
        const lists = await this.getLists(space.id);
        for (const list of lists) {
          const tasks = await this.getTasks(list.id, {
            archived: false,
            include_closed: options.include_closed || false
          });

          const filteredTasks = tasks.filter(task => {
            const matchesQuery = task.name.toLowerCase().includes(query.toLowerCase()) ||
                                (task.description && task.description.toLowerCase().includes(query.toLowerCase()));
            
            if (options.status && task.status?.status !== options.status) return false;
            if (options.priority && task.priority?.priority !== options.priority) return false;
            if (options.assignee && !task.assignees?.some(a => a.email === options.assignee)) return false;
            
            return matchesQuery;
          });

          results.push(...filteredTasks);
        }
      }

      return results;
    } catch (error) {
      console.error('Erro ao buscar tarefas:', error);
      return [];
    }
  }
}

export default new ClickUpService();
