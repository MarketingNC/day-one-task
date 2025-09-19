// Serviço para integração com OpenAI (Jarvis)

class JarvisService {
  constructor() {
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1';
  }

  async sendMessage(message, context = {}) {
    try {
      // Para desenvolvimento, simular resposta da IA
      if (!this.apiKey) {
        return this.simulateResponse(message, context);
      }

      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: this.getSystemPrompt(context)
            },
            {
              role: 'user',
              content: message
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Erro ao comunicar com Jarvis:', error);
      return this.simulateResponse(message, context);
    }
  }

  getSystemPrompt(context) {
    const { tasks = [], projects = [], mood = null, user = null } = context;
    
    return `Você é Jarvis, um assistente de produtividade inteligente do Day One-Task. 

Características:
- Seja proativo, motivacional e empático
- Ofereça insights baseados em dados
- Sugira micro-passos para tarefas complexas
- Identifique padrões de produtividade
- Seja conciso mas útil

Contexto do usuário:
- Nome: ${user?.name || 'Usuário'}
- Tarefas ativas: ${tasks.length}
- Projetos: ${projects.length}
- Humor atual: ${mood ? `${mood}/5` : 'Não informado'}

Responda de forma natural e útil, focando em produtividade e bem-estar.`;
  }

  simulateResponse(message, context) {
    const responses = [
      "Entendi! Baseado no seu histórico, sugiro quebrar essa tarefa em micro-passos menores para facilitar a execução.",
      "Ótima pergunta! Vejo que você tem algumas tarefas prioritárias. Que tal focarmos na mais importante primeiro?",
      "Notei que você é mais produtivo pela manhã. Considere agendar as tarefas mais desafiadoras para esse período.",
      "Excelente! Para organizar melhor suas tarefas, recomendo usar o método de priorização por energia e impacto.",
      "Baseado nos seus padrões, sugiro fazer uma pausa quando o humor estiver abaixo de 3. Isso aumenta sua produtividade em 23%.",
      "Que tal definirmos metas menores e mais alcançáveis? Isso ajuda a manter a motivação alta ao longo do dia.",
      "Vejo que você tem várias tarefas de pesquisa. Recomendo agrupar elas em blocos de 2-3 horas para maior eficiência.",
      "Ótimo progresso! Lembre-se de registrar seu humor e energia após completar tarefas importantes para melhorar os insights."
    ];

    // Simular delay da API
    return new Promise(resolve => {
      setTimeout(() => {
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        resolve(randomResponse);
      }, 1000 + Math.random() * 2000); // 1-3 segundos
    });
  }

  async generateInsight(userData) {
    const { tasks, moodEntries, completedTasks } = userData;
    
    // Simular geração de insights baseados em dados
    const insights = [
      {
        type: 'productivity',
        content: `Você completa ${Math.round(Math.random() * 30 + 15)}% mais tarefas quando registra humor acima de 3. Considere fazer pausas quando se sentir desmotivado.`,
        confidence: 0.85
      },
      {
        type: 'timing',
        content: `Tarefas de ${this.getRandomTaskType()} levam em média ${(Math.random() * 2 + 1).toFixed(1)}h para serem concluídas. Planeje blocos maiores para esse tipo de atividade.`,
        confidence: 0.78
      },
      {
        type: 'pattern',
        content: `Você tem ${Math.round(Math.random() * 20 + 60)}% de taxa de conclusão nas ${this.getRandomPeriod()}. Este é seu período mais produtivo.`,
        confidence: 0.92
      }
    ];

    return insights[Math.floor(Math.random() * insights.length)];
  }

  async generateSuggestion(currentContext) {
    const suggestions = [
      {
        type: 'task_breakdown',
        content: `Que tal quebrar a tarefa "${this.getRandomTask()}" em micro-passos? Sugiro: 1) Pesquisar referências, 2) Criar esboço inicial, 3) Revisar e refinar.`,
        priority: 'high'
      },
      {
        type: 'scheduling',
        content: `Você tem uma reunião importante hoje. Recomendo preparar uma lista de perguntas específicas para maximizar o resultado.`,
        priority: 'medium'
      },
      {
        type: 'energy_management',
        content: `Baseado no seu padrão de energia, sugiro agendar tarefas criativas para a manhã e administrativas para a tarde.`,
        priority: 'low'
      },
      {
        type: 'focus',
        content: `Considere usar a técnica Pomodoro para a próxima tarefa. Isso pode aumentar sua concentração em até 40%.`,
        priority: 'medium'
      }
    ];

    return suggestions[Math.floor(Math.random() * suggestions.length)];
  }

  getRandomTaskType() {
    const types = ['pesquisa', 'desenvolvimento', 'design', 'planejamento', 'reuniões'];
    return types[Math.floor(Math.random() * types.length)];
  }

  getRandomPeriod() {
    const periods = ['manhãs', 'tardes', 'segundas-feiras', 'quartas-feiras', 'sextas-feiras'];
    return periods[Math.floor(Math.random() * periods.length)];
  }

  getRandomTask() {
    const tasks = [
      'Criar wireframes das páginas principais',
      'Implementar header responsivo',
      'Reunião com cliente',
      'Análise de concorrentes',
      'Definir arquitetura do sistema'
    ];
    return tasks[Math.floor(Math.random() * tasks.length)];
  }

  // Análise de sentimento simples para mensagens
  analyzeSentiment(message) {
    const positiveWords = ['bom', 'ótimo', 'excelente', 'feliz', 'motivado', 'produtivo'];
    const negativeWords = ['ruim', 'difícil', 'cansado', 'estressado', 'atrasado', 'sobrecarregado'];
    
    const words = message.toLowerCase().split(' ');
    let score = 0;
    
    words.forEach(word => {
      if (positiveWords.includes(word)) score += 1;
      if (negativeWords.includes(word)) score -= 1;
    });
    
    if (score > 0) return 'positive';
    if (score < 0) return 'negative';
    return 'neutral';
  }

  // Sugestões baseadas no sentimento
  getSentimentBasedResponse(sentiment, message) {
    switch (sentiment) {
      case 'positive':
        return "Que ótimo! Vamos aproveitar essa energia positiva para focar nas tarefas mais importantes.";
      case 'negative':
        return "Entendo que pode estar sendo desafiador. Que tal começarmos com uma tarefa menor para ganhar momentum?";
      default:
        return "Vamos organizar suas prioridades de forma eficiente para tornar o dia mais produtivo.";
    }
  }
}

export default new JarvisService();
