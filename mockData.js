// Dados mock para demonstração do Day One-Task

export const mockProjects = [
  {
    id: '1',
    user_id: '1',
    name: 'Redesign do Website',
    type: 'own',
    phase: 'construction',
    status: 'active',
    created_at: new Date('2024-01-15').toISOString()
  },
  {
    id: '2',
    user_id: '1',
    name: 'App Mobile Cliente',
    type: 'third_party',
    phase: 'structure',
    status: 'active',
    created_at: new Date('2024-02-01').toISOString()
  },
  {
    id: '3',
    user_id: '1',
    name: 'Sistema de CRM',
    type: 'own',
    phase: 'foundation',
    status: 'paused',
    created_at: new Date('2024-01-20').toISOString()
  }
];

export const mockTasks = [
  {
    id: '1',
    project_id: '1',
    title: 'Pesquisar tendências de design 2024',
    description: 'Analisar as principais tendências de UI/UX para aplicar no redesign',
    type: 'research',
    status: 'done',
    priority: 4,
    parent_id: null,
    tags: ['design', 'pesquisa', 'ui/ux'],
    mood: 4,
    energy: 3,
    motivation: 5,
    due_date: new Date('2024-09-18').toISOString(),
    completed_at: new Date('2024-09-17').toISOString(),
    created_at: new Date('2024-09-15').toISOString()
  },
  {
    id: '2',
    project_id: '1',
    title: 'Criar wireframes das páginas principais',
    description: 'Desenvolver wireframes para home, sobre e contato',
    type: 'base',
    status: 'ongoing',
    priority: 5,
    parent_id: null,
    tags: ['design', 'wireframe', 'planejamento'],
    mood: 3,
    energy: 4,
    motivation: 4,
    due_date: new Date('2024-09-20').toISOString(),
    created_at: new Date('2024-09-16').toISOString()
  },
  {
    id: '3',
    project_id: '1',
    title: 'Definir paleta de cores',
    description: 'Escolher cores que transmitam confiança e modernidade',
    type: 'form',
    status: 'pending',
    priority: 3,
    parent_id: '2',
    tags: ['design', 'cores', 'branding'],
    due_date: new Date('2024-09-19').toISOString(),
    created_at: new Date('2024-09-16').toISOString()
  },
  {
    id: '4',
    project_id: '2',
    title: 'Reunião com cliente - requisitos',
    description: 'Alinhar expectativas e coletar requisitos detalhados',
    type: 'challenge',
    status: 'challenge',
    priority: 5,
    parent_id: null,
    tags: ['reunião', 'cliente', 'requisitos'],
    due_date: new Date('2024-09-19').toISOString(),
    created_at: new Date('2024-09-17').toISOString()
  },
  {
    id: '5',
    project_id: '1',
    title: 'Implementar header responsivo',
    description: 'Codificar o header com navegação responsiva',
    type: 'deliverable',
    status: 'backlog',
    priority: 4,
    parent_id: null,
    tags: ['desenvolvimento', 'frontend', 'responsivo'],
    due_date: new Date('2024-09-22').toISOString(),
    created_at: new Date('2024-09-18').toISOString()
  },
  {
    id: '6',
    project_id: '2',
    title: 'Análise de concorrentes',
    description: 'Estudar apps similares no mercado',
    type: 'research',
    status: 'review',
    priority: 3,
    parent_id: null,
    tags: ['pesquisa', 'concorrência', 'análise'],
    due_date: new Date('2024-09-21').toISOString(),
    created_at: new Date('2024-09-16').toISOString()
  },
  {
    id: '7',
    project_id: '1',
    title: 'Testar usabilidade do protótipo',
    description: 'Realizar testes com usuários reais',
    type: 'challenge',
    status: 'pending',
    priority: 4,
    parent_id: '2',
    tags: ['teste', 'usabilidade', 'usuário'],
    due_date: new Date('2024-09-25').toISOString(),
    created_at: new Date('2024-09-18').toISOString()
  },
  {
    id: '8',
    project_id: '3',
    title: 'Definir arquitetura do sistema',
    description: 'Planejar a estrutura técnica do CRM',
    type: 'base',
    status: 'backlog',
    priority: 5,
    parent_id: null,
    tags: ['arquitetura', 'planejamento', 'backend'],
    due_date: new Date('2024-09-30').toISOString(),
    created_at: new Date('2024-09-10').toISOString()
  }
];

export const mockMoodEntries = [
  {
    id: '1',
    task_id: '1',
    mood: 4,
    energy: 3,
    motivation: 5,
    timestamp: new Date('2024-09-17T09:00:00').toISOString()
  },
  {
    id: '2',
    task_id: '2',
    mood: 3,
    energy: 4,
    motivation: 4,
    timestamp: new Date('2024-09-18T10:30:00').toISOString()
  },
  {
    id: '3',
    task_id: '4',
    mood: 2,
    energy: 2,
    motivation: 3,
    timestamp: new Date('2024-09-18T14:00:00').toISOString()
  },
  {
    id: '4',
    mood: 4,
    energy: 4,
    motivation: 4,
    timestamp: new Date('2024-09-19T08:00:00').toISOString()
  }
];

export const mockJarvisMessages = [
  {
    id: '1',
    type: 'assistant',
    content: 'Bom dia! Notei que você tem 3 tarefas prioritárias para hoje. Gostaria de revisar a ordem delas?',
    sender: 'jarvis',
    timestamp: new Date('2024-09-19T08:00:00').toISOString()
  },
  {
    id: '2',
    type: 'assistant',
    content: 'Baseado no seu histórico, você é mais produtivo pela manhã. Que tal focar nas tarefas mais desafiadoras agora?',
    sender: 'jarvis',
    timestamp: new Date('2024-09-19T08:30:00').toISOString()
  }
];

export const mockInsights = [
  {
    id: '1',
    content: 'Você completa 23% mais tarefas quando registra humor acima de 3. Considere fazer uma pausa quando se sentir desmotivado.',
    timestamp: new Date('2024-09-18T16:00:00').toISOString()
  },
  {
    id: '2',
    content: 'Tarefas de pesquisa levam em média 2.5h para serem concluídas. Planeje blocos maiores para esse tipo de atividade.',
    timestamp: new Date('2024-09-17T14:00:00').toISOString()
  }
];

export const mockSuggestions = [
  {
    id: '1',
    content: 'Que tal quebrar a tarefa "Criar wireframes" em micro-passos? Sugiro: 1) Esboçar layout geral, 2) Definir componentes, 3) Revisar fluxo.',
    timestamp: new Date('2024-09-19T09:00:00').toISOString()
  },
  {
    id: '2',
    content: 'Você tem uma reunião importante hoje. Recomendo preparar uma lista de perguntas específicas para maximizar o resultado.',
    timestamp: new Date('2024-09-19T07:30:00').toISOString()
  }
];
