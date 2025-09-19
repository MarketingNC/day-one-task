import React, { useEffect } from 'react';
import { useAppStore, useMoodStore, useJarvisStore } from '@/stores/useAppStore';
import { MainLayout } from '@/components/layout/MainLayout';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { Timeline } from '@/components/timeline/Timeline';
import { RepetitiveBlocks } from '@/components/blocks/RepetitiveBlocks';
import { PWAStatus } from '@/components/pwa/PWAStatus';
import { 
  mockProjects, 
  mockTasks, 
  mockMoodEntries, 
  mockJarvisMessages, 
  mockInsights, 
  mockSuggestions 
} from '@/data/mockData';
import './App.css';

function App() {
  const { currentView, setUser, setProjects, setTasks } = useAppStore();
  const { moodEntries, addMoodEntry } = useMoodStore();
  const { messages, addMessage, addInsight, addSuggestion } = useJarvisStore();

  useEffect(() => {
    // Simular usuário logado para desenvolvimento
    setUser({
      id: '1',
      name: 'Usuário Demo',
      email: 'demo@dayonetask.com',
      plan: 'premium'
    });

    // Carregar dados mock
    setProjects(mockProjects);
    setTasks(mockTasks);

    // Carregar dados de humor apenas se não existirem
    if (moodEntries.length === 0) {
      mockMoodEntries.forEach(entry => addMoodEntry(entry));
    }

    // Carregar mensagens do Jarvis apenas se não existirem
    if (messages.length === 0) {
      mockJarvisMessages.forEach(message => addMessage(message));
      mockInsights.forEach(insight => addInsight(insight));
      mockSuggestions.forEach(suggestion => addSuggestion(suggestion));
    }

    // Aplicar dark mode por padrão
    document.documentElement.classList.add('dark');
  }, [setUser, setProjects, setTasks, moodEntries.length, messages.length, addMoodEntry, addMessage, addInsight, addSuggestion]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'kanban':
        return <KanbanBoard />;
      case 'timeline':
        return <Timeline />;
      case 'blocks':
        return <RepetitiveBlocks />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <MainLayout>
      {renderCurrentView()}
      <PWAStatus />
    </MainLayout>
  );
}

export default App;
