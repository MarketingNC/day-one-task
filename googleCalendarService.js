// Serviço para integração com Google Calendar

class GoogleCalendarService {
  constructor() {
    this.clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    this.apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
    this.discoveryDoc = 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';
    this.scopes = 'https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/calendar.events';
    this.gapi = null;
    this.isInitialized = false;
    this.isSignedIn = false;
  }

  async initialize() {
    try {
      // Para desenvolvimento, simular inicialização
      if (!this.clientId || !this.apiKey) {
        console.log('Google Calendar: Usando modo simulado (credenciais não configuradas)');
        this.isInitialized = true;
        return true;
      }

      // Carregar Google API
      if (!window.gapi) {
        await this.loadGoogleAPI();
      }

      this.gapi = window.gapi;
      
      await this.gapi.load('client:auth2', async () => {
        await this.gapi.client.init({
          apiKey: this.apiKey,
          clientId: this.clientId,
          discoveryDocs: [this.discoveryDoc],
          scope: this.scopes
        });

        this.isInitialized = true;
        this.isSignedIn = this.gapi.auth2.getAuthInstance().isSignedIn.get();
      });

      return true;
    } catch (error) {
      console.error('Erro ao inicializar Google Calendar:', error);
      this.isInitialized = true; // Continuar em modo simulado
      return false;
    }
  }

  loadGoogleAPI() {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async signIn() {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      if (!this.gapi) {
        // Modo simulado
        this.isSignedIn = true;
        return { success: true, message: 'Conectado ao Google Calendar (modo simulado)' };
      }

      const authInstance = this.gapi.auth2.getAuthInstance();
      await authInstance.signIn();
      this.isSignedIn = true;
      
      return { success: true, message: 'Conectado ao Google Calendar com sucesso!' };
    } catch (error) {
      console.error('Erro ao fazer login no Google Calendar:', error);
      return { success: false, message: 'Erro ao conectar com Google Calendar' };
    }
  }

  async signOut() {
    try {
      if (this.gapi) {
        const authInstance = this.gapi.auth2.getAuthInstance();
        await authInstance.signOut();
      }
      this.isSignedIn = false;
      return { success: true, message: 'Desconectado do Google Calendar' };
    } catch (error) {
      console.error('Erro ao fazer logout do Google Calendar:', error);
      return { success: false, message: 'Erro ao desconectar do Google Calendar' };
    }
  }

  async getEvents(timeMin = null, timeMax = null, maxResults = 50) {
    try {
      if (!this.isSignedIn) {
        return this.getMockEvents();
      }

      if (!this.gapi) {
        return this.getMockEvents();
      }

      const now = new Date();
      const startTime = timeMin || new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      const endTime = timeMax || new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7).toISOString();

      const response = await this.gapi.client.calendar.events.list({
        calendarId: 'primary',
        timeMin: startTime,
        timeMax: endTime,
        showDeleted: false,
        singleEvents: true,
        maxResults: maxResults,
        orderBy: 'startTime'
      });

      return this.formatEvents(response.result.items || []);
    } catch (error) {
      console.error('Erro ao buscar eventos do Google Calendar:', error);
      return this.getMockEvents();
    }
  }

  getMockEvents() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    return [
      {
        id: 'mock-1',
        title: 'Reunião de Planejamento',
        start: new Date(today.getTime() + 9 * 60 * 60 * 1000), // 9h
        end: new Date(today.getTime() + 10 * 60 * 60 * 1000), // 10h
        description: 'Reunião semanal de planejamento da equipe',
        location: 'Sala de Reuniões A',
        attendees: ['joao@empresa.com', 'maria@empresa.com'],
        source: 'google_calendar'
      },
      {
        id: 'mock-2',
        title: 'Apresentação do Projeto',
        start: new Date(today.getTime() + 14 * 60 * 60 * 1000), // 14h
        end: new Date(today.getTime() + 15.5 * 60 * 60 * 1000), // 15h30
        description: 'Apresentação dos resultados do projeto Day One-Task',
        location: 'Auditório Principal',
        attendees: ['cliente@empresa.com'],
        source: 'google_calendar'
      },
      {
        id: 'mock-3',
        title: 'Call com Cliente',
        start: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 16 * 60 * 60 * 1000), // Amanhã 16h
        end: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 17 * 60 * 60 * 1000), // Amanhã 17h
        description: 'Revisão dos requisitos e feedback',
        location: 'Google Meet',
        attendees: ['cliente@empresa.com'],
        source: 'google_calendar'
      }
    ];
  }

  formatEvents(events) {
    return events.map(event => ({
      id: event.id,
      title: event.summary || 'Sem título',
      start: new Date(event.start.dateTime || event.start.date),
      end: new Date(event.end.dateTime || event.end.date),
      description: event.description || '',
      location: event.location || '',
      attendees: (event.attendees || []).map(a => a.email),
      source: 'google_calendar',
      htmlLink: event.htmlLink
    }));
  }

  async createEvent(eventData) {
    try {
      if (!this.isSignedIn) {
        return { success: false, message: 'Não conectado ao Google Calendar' };
      }

      if (!this.gapi) {
        // Modo simulado
        return { 
          success: true, 
          message: 'Evento criado (modo simulado)',
          event: { id: 'mock-' + Date.now(), ...eventData }
        };
      }

      const event = {
        summary: eventData.title,
        description: eventData.description || '',
        start: {
          dateTime: eventData.start.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        end: {
          dateTime: eventData.end.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        location: eventData.location || '',
        attendees: (eventData.attendees || []).map(email => ({ email }))
      };

      const response = await this.gapi.client.calendar.events.insert({
        calendarId: 'primary',
        resource: event
      });

      return { 
        success: true, 
        message: 'Evento criado com sucesso!',
        event: this.formatEvents([response.result])[0]
      };
    } catch (error) {
      console.error('Erro ao criar evento no Google Calendar:', error);
      return { success: false, message: 'Erro ao criar evento' };
    }
  }

  async updateEvent(eventId, eventData) {
    try {
      if (!this.isSignedIn) {
        return { success: false, message: 'Não conectado ao Google Calendar' };
      }

      if (!this.gapi) {
        return { success: true, message: 'Evento atualizado (modo simulado)' };
      }

      const event = {
        summary: eventData.title,
        description: eventData.description || '',
        start: {
          dateTime: eventData.start.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        end: {
          dateTime: eventData.end.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        location: eventData.location || ''
      };

      await this.gapi.client.calendar.events.update({
        calendarId: 'primary',
        eventId: eventId,
        resource: event
      });

      return { success: true, message: 'Evento atualizado com sucesso!' };
    } catch (error) {
      console.error('Erro ao atualizar evento no Google Calendar:', error);
      return { success: false, message: 'Erro ao atualizar evento' };
    }
  }

  async deleteEvent(eventId) {
    try {
      if (!this.isSignedIn) {
        return { success: false, message: 'Não conectado ao Google Calendar' };
      }

      if (!this.gapi) {
        return { success: true, message: 'Evento removido (modo simulado)' };
      }

      await this.gapi.client.calendar.events.delete({
        calendarId: 'primary',
        eventId: eventId
      });

      return { success: true, message: 'Evento removido com sucesso!' };
    } catch (error) {
      console.error('Erro ao remover evento do Google Calendar:', error);
      return { success: false, message: 'Erro ao remover evento' };
    }
  }

  // Sincronização com tarefas do Day One-Task
  async syncTasksToCalendar(tasks) {
    const results = [];
    
    for (const task of tasks) {
      if (task.due_date && task.status !== 'done') {
        try {
          const eventData = {
            title: `[Tarefa] ${task.title}`,
            description: `Tarefa do Day One-Task\n\nDescrição: ${task.description || 'Sem descrição'}\nPrioridade: ${task.priority}/5\nTipo: ${task.type}`,
            start: new Date(task.due_date),
            end: new Date(new Date(task.due_date).getTime() + 60 * 60 * 1000), // 1 hora de duração
            location: 'Day One-Task'
          };

          const result = await this.createEvent(eventData);
          results.push({ task: task.id, success: result.success, message: result.message });
        } catch (error) {
          results.push({ task: task.id, success: false, message: error.message });
        }
      }
    }

    return results;
  }

  // Análise de conflitos de agenda
  async checkScheduleConflicts(newTaskDate, duration = 1) {
    try {
      const startTime = new Date(newTaskDate);
      const endTime = new Date(startTime.getTime() + duration * 60 * 60 * 1000);
      
      const events = await this.getEvents(
        startTime.toISOString(),
        endTime.toISOString()
      );

      const conflicts = events.filter(event => {
        const eventStart = new Date(event.start);
        const eventEnd = new Date(event.end);
        
        return (startTime < eventEnd && endTime > eventStart);
      });

      return {
        hasConflicts: conflicts.length > 0,
        conflicts: conflicts,
        suggestions: this.generateScheduleSuggestions(startTime, duration, events)
      };
    } catch (error) {
      console.error('Erro ao verificar conflitos de agenda:', error);
      return { hasConflicts: false, conflicts: [], suggestions: [] };
    }
  }

  generateScheduleSuggestions(preferredTime, duration, existingEvents) {
    const suggestions = [];
    const startOfDay = new Date(preferredTime);
    startOfDay.setHours(8, 0, 0, 0); // Começar às 8h
    
    const endOfDay = new Date(preferredTime);
    endOfDay.setHours(18, 0, 0, 0); // Terminar às 18h

    // Procurar slots livres de 1 hora
    for (let time = new Date(startOfDay); time < endOfDay; time.setHours(time.getHours() + 1)) {
      const slotEnd = new Date(time.getTime() + duration * 60 * 60 * 1000);
      
      const hasConflict = existingEvents.some(event => {
        const eventStart = new Date(event.start);
        const eventEnd = new Date(event.end);
        return (time < eventEnd && slotEnd > eventStart);
      });

      if (!hasConflict) {
        suggestions.push({
          start: new Date(time),
          end: new Date(slotEnd),
          reason: 'Horário livre disponível'
        });
      }

      if (suggestions.length >= 3) break; // Limitar a 3 sugestões
    }

    return suggestions;
  }

  // Estatísticas de agenda
  async getCalendarStats(days = 7) {
    try {
      const now = new Date();
      const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endTime = new Date(startTime.getTime() + days * 24 * 60 * 60 * 1000);

      const events = await this.getEvents(startTime.toISOString(), endTime.toISOString());

      const stats = {
        totalEvents: events.length,
        totalHours: 0,
        averageEventsPerDay: events.length / days,
        busiestDay: null,
        freestDay: null,
        eventsByDay: {}
      };

      // Calcular estatísticas por dia
      for (let d = 0; d < days; d++) {
        const day = new Date(startTime.getTime() + d * 24 * 60 * 60 * 1000);
        const dayKey = day.toISOString().split('T')[0];
        
        const dayEvents = events.filter(event => {
          const eventDate = new Date(event.start).toISOString().split('T')[0];
          return eventDate === dayKey;
        });

        const dayHours = dayEvents.reduce((total, event) => {
          const duration = (new Date(event.end) - new Date(event.start)) / (1000 * 60 * 60);
          return total + duration;
        }, 0);

        stats.eventsByDay[dayKey] = {
          events: dayEvents.length,
          hours: dayHours
        };

        stats.totalHours += dayHours;
      }

      // Encontrar dia mais ocupado e mais livre
      const dayStats = Object.entries(stats.eventsByDay);
      if (dayStats.length > 0) {
        stats.busiestDay = dayStats.reduce((max, current) => 
          current[1].hours > max[1].hours ? current : max
        );
        stats.freestDay = dayStats.reduce((min, current) => 
          current[1].hours < min[1].hours ? current : min
        );
      }

      return stats;
    } catch (error) {
      console.error('Erro ao calcular estatísticas da agenda:', error);
      return null;
    }
  }
}

export default new GoogleCalendarService();
