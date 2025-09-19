import React, { useState, useRef, useEffect } from 'react';
import { useAppStore, useJarvisStore, useMoodStore } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import jarvisService from '@/services/jarvisService';
import { 
  X,
  Send,
  Mic,
  MicOff,
  Bot,
  Lightbulb,
  TrendingUp,
  MessageCircle,
  Volume2,
  VolumeX
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function JarvisSidebar() {
  const { jarvisOpen, toggleJarvis, tasks, projects, user } = useAppStore();
  const { getAverageMood } = useMoodStore();
  const { 
    messages, 
    isTyping, 
    isListening, 
    insights,
    suggestions,
    addMessage,
    setTyping,
    setListening,
    addInsight,
    addSuggestion
  } = useJarvisStore();
  
  const [inputValue, setInputValue] = useState('');
  const [activeTab, setActiveTab] = useState('chat'); // chat, insights, suggestions
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Gerar insights e sugestões automaticamente
  useEffect(() => {
    if (jarvisOpen && tasks.length > 0) {
      generateAutomaticInsights();
      generateAutomaticSuggestions();
    }
  }, [jarvisOpen, tasks.length]);

  const generateAutomaticInsights = async () => {
    try {
      const averageMood = getAverageMood(7);
      const userData = {
        tasks,
        moodEntries: averageMood ? [averageMood] : [],
        completedTasks: tasks.filter(t => t.status === 'done')
      };

      const insight = await jarvisService.generateInsight(userData);
      if (insight && insights.length < 5) { // Limitar a 5 insights
        addInsight(insight);
      }
    } catch (error) {
      console.error('Erro ao gerar insight:', error);
    }
  };

  const generateAutomaticSuggestions = async () => {
    try {
      const currentContext = {
        tasks,
        projects,
        user,
        currentTime: new Date()
      };

      const suggestion = await jarvisService.generateSuggestion(currentContext);
      if (suggestion && suggestions.length < 5) { // Limitar a 5 sugestões
        addSuggestion(suggestion);
      }
    } catch (error) {
      console.error('Erro ao gerar sugestão:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;
    
    const userMessage = {
      type: 'user',
      content: inputValue,
      sender: 'user'
    };

    addMessage(userMessage);
    setInputValue('');
    setTyping(true);
    
    try {
      const averageMood = getAverageMood(7);
      const context = {
        tasks,
        projects,
        mood: averageMood,
        user
      };

      const response = await jarvisService.sendMessage(inputValue, context);
      
      const jarvisMessage = {
        type: 'assistant',
        content: response,
        sender: 'jarvis'
      };

      addMessage(jarvisMessage);
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      const errorMessage = {
        type: 'assistant',
        content: 'Desculpe, ocorreu um erro. Tente novamente em alguns instantes.',
        sender: 'jarvis'
      };
      addMessage(errorMessage);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleVoiceInput = () => {
    setListening(!isListening);
    
    if (!isListening) {
      // Simular reconhecimento de voz
      setTimeout(() => {
        setInputValue('Como posso organizar melhor minhas tarefas hoje?');
        setListening(false);
      }, 3000);
    }
  };

  const tabs = [
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'insights', label: 'Insights', icon: TrendingUp },
    { id: 'suggestions', label: 'Sugestões', icon: Lightbulb }
  ];

  if (!jarvisOpen) return null;

  return (
    <aside className="fixed right-0 top-0 h-full w-80 bg-card border-l border-border z-30 flex flex-col">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-primary" />
          <span className="font-semibold">Jarvis</span>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleJarvis}
          className="p-1"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "text-primary border-b-2 border-primary bg-primary/5"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Conteúdo */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'chat' && (
          <div className="h-full flex flex-col">
            {/* Mensagens */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Olá! Sou o Jarvis, seu assistente de produtividade.</p>
                  <p className="text-sm mt-2">Como posso ajudar você hoje?</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "flex gap-3",
                      message.sender === 'user' ? "justify-end" : "justify-start"
                    )}
                  >
                    {message.sender === 'jarvis' && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-lg px-3 py-2 text-sm",
                        message.sender === 'user'
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      )}
                    >
                      {message.content}
                    </div>
                  </div>
                ))
              )}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-lg px-3 py-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Digite sua mensagem..."
                    className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                    rows={1}
                    style={{ minHeight: '40px', maxHeight: '120px' }}
                    disabled={isTyping}
                  />
                </div>
                <Button
                  variant={isListening ? "default" : "outline"}
                  size="sm"
                  onClick={toggleVoiceInput}
                  className="p-2"
                  disabled={isTyping}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isTyping}
                  size="sm"
                  className="p-2"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              {isListening && (
                <div className="mt-2 text-xs text-muted-foreground flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  Ouvindo...
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Insights Recentes</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={generateAutomaticInsights}
                className="text-xs"
              >
                Atualizar
              </Button>
            </div>
            {insights.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhum insight disponível ainda.</p>
                <p className="text-xs mt-1">Continue usando o app para gerar insights personalizados.</p>
              </div>
            ) : (
              insights.slice(-5).map((insight) => (
                <div key={insight.id} className="p-3 bg-muted rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm">{insight.content}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(insight.timestamp).toLocaleDateString()}
                        </span>
                        {insight.confidence && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {Math.round(insight.confidence * 100)}% confiança
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'suggestions' && (
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Sugestões</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={generateAutomaticSuggestions}
                className="text-xs"
              >
                Atualizar
              </Button>
            </div>
            {suggestions.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <Lightbulb className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Nenhuma sugestão disponível ainda.</p>
                <p className="text-xs mt-1">Continue usando o app para receber sugestões personalizadas.</p>
              </div>
            ) : (
              suggestions.slice(-5).map((suggestion) => (
                <div key={suggestion.id} className="p-3 bg-muted rounded-lg">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm">{suggestion.content}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(suggestion.timestamp).toLocaleDateString()}
                        </span>
                        {suggestion.priority && (
                          <span className={cn(
                            "text-xs px-2 py-1 rounded",
                            suggestion.priority === 'high' && "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400",
                            suggestion.priority === 'medium' && "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400",
                            suggestion.priority === 'low' && "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                          )}>
                            {suggestion.priority === 'high' ? 'Alta' : 
                             suggestion.priority === 'medium' ? 'Média' : 'Baixa'} prioridade
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
