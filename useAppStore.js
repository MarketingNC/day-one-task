import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Store principal da aplicação
export const useAppStore = create(
  persist(
    (set, get) => ({
      // Estado do usuário
      user: null,
      isAuthenticated: false,
      
      // Estado da aplicação
      currentView: 'dashboard', // dashboard, kanban, timeline, blocks
      darkMode: true,
      sidebarOpen: false,
      jarvisOpen: false,
      
      // Projetos e tarefas
      projects: [],
      currentProject: null,
      tasks: [],
      
      // Filtros e configurações
      filters: {
        status: 'all',
        priority: 'all',
        tags: []
      },
      
      // Actions
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      logout: () => set({ user: null, isAuthenticated: false }),
      
      setCurrentView: (view) => set({ currentView: view }),
      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      toggleJarvis: () => set((state) => ({ jarvisOpen: !state.jarvisOpen })),
      
      setProjects: (projects) => set({ projects }),
      setCurrentProject: (project) => set({ currentProject: project }),
      addProject: (project) => set((state) => ({ 
        projects: [...state.projects, project] 
      })),
      
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => ({ 
        tasks: [...state.tasks, task] 
      })),
      updateTask: (taskId, updates) => set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === taskId ? { ...task, ...updates } : task
        )
      })),
      deleteTask: (taskId) => set((state) => ({
        tasks: state.tasks.filter(task => task.id !== taskId)
      })),
      
      setFilters: (filters) => set({ filters }),
    }),
    {
      name: 'day-one-task-storage',
      partialize: (state) => ({
        darkMode: state.darkMode,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        projects: state.projects,
        tasks: state.tasks,
      }),
    }
  )
);

// Store específico para humor, energia e vontade
export const useMoodStore = create(
  persist(
    (set, get) => ({
      // Registros de humor, energia e vontade
      moodEntries: [],
      
      // Actions
      addMoodEntry: (entry) => set((state) => ({
        moodEntries: [...state.moodEntries, {
          ...entry,
          id: Date.now().toString(),
          timestamp: new Date().toISOString()
        }]
      })),
      
      getMoodByDate: (date) => {
        const entries = get().moodEntries;
        return entries.filter(entry => 
          entry.timestamp.startsWith(date)
        );
      },
      
      getAverageMood: (days = 7) => {
        const entries = get().moodEntries;
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - days);
        
        const recentEntries = entries.filter(entry => 
          new Date(entry.timestamp) >= cutoff
        );
        
        if (recentEntries.length === 0) return null;
        
        const totals = recentEntries.reduce((acc, entry) => ({
          mood: acc.mood + (entry.mood || 0),
          energy: acc.energy + (entry.energy || 0),
          motivation: acc.motivation + (entry.motivation || 0)
        }), { mood: 0, energy: 0, motivation: 0 });
        
        return {
          mood: Math.round(totals.mood / recentEntries.length),
          energy: Math.round(totals.energy / recentEntries.length),
          motivation: Math.round(totals.motivation / recentEntries.length)
        };
      }
    }),
    {
      name: 'day-one-task-mood-storage'
    }
  )
);

// Store para Jarvis (IA)
export const useJarvisStore = create((set, get) => ({
  // Estado da conversa
  messages: [],
  isTyping: false,
  isListening: false,
  
  // Insights e sugestões
  insights: [],
  suggestions: [],
  
  // Actions
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    }]
  })),
  
  setTyping: (isTyping) => set({ isTyping }),
  setListening: (isListening) => set({ isListening }),
  
  addInsight: (insight) => set((state) => ({
    insights: [...state.insights, {
      ...insight,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    }]
  })),
  
  addSuggestion: (suggestion) => set((state) => ({
    suggestions: [...state.suggestions, {
      ...suggestion,
      id: Date.now().toString(),
      timestamp: new Date().toISOString()
    }]
  })),
  
  clearMessages: () => set({ messages: [] }),
  clearInsights: () => set({ insights: [] }),
  clearSuggestions: () => set({ suggestions: [] })
}));
