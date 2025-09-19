import React, { useState, useEffect } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus,
  Play,
  Pause,
  RotateCcw,
  Calendar,
  Clock,
  Target,
  Settings,
  Copy,
  Trash2,
  Edit,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { cn } from '@/lib/utils';

const RECURRENCE_PATTERNS = {
  daily: { label: 'Diário', icon: Calendar },
  weekly: { label: 'Semanal', icon: Calendar },
  monthly: { label: 'Mensal', icon: Calendar },
  custom: { label: 'Personalizado', icon: Settings }
};

const BLOCK_TYPES = {
  focus: { 
    label: 'Foco Profundo', 
    color: 'bg-blue-500', 
    description: 'Blocos para trabalho concentrado sem interrupções' 
  },
  creative: { 
    label: 'Criativo', 
    color: 'bg-purple-500', 
    description: 'Blocos para atividades criativas e brainstorming' 
  },
  administrative: { 
    label: 'Administrativo', 
    color: 'bg-green-500', 
    description: 'Blocos para tarefas administrativas e organizacionais' 
  },
  learning: { 
    label: 'Aprendizado', 
    color: 'bg-orange-500', 
    description: 'Blocos dedicados ao estudo e desenvolvimento' 
  },
  review: { 
    label: 'Revisão', 
    color: 'bg-yellow-500', 
    description: 'Blocos para revisão e planejamento' 
  },
  break: { 
    label: 'Pausa', 
    color: 'bg-gray-500', 
    description: 'Blocos para descanso e recuperação' 
  }
};

export function RepetitiveBlocks() {
  const { tasks, addTask, updateTask } = useAppStore();
  const [blocks, setBlocks] = useState([]);
  const [activeBlocks, setActiveBlocks] = useState(new Set());
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Atualizar tempo atual a cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Carregar blocos salvos
  useEffect(() => {
    const savedBlocks = localStorage.getItem('day-one-task-blocks');
    if (savedBlocks) {
      setBlocks(JSON.parse(savedBlocks));
    } else {
      // Criar blocos de exemplo
      const exampleBlocks = [
        {
          id: 'block-1',
          name: 'Foco Matinal',
          type: 'focus',
          duration: 120, // minutos
          recurrence: 'daily',
          startTime: '09:00',
          isActive: true,
          tasks: ['task-1', 'task-2'],
          description: 'Bloco de foco para tarefas prioritárias da manhã',
          createdAt: new Date().toISOString(),
          stats: {
            completedSessions: 15,
            totalSessions: 20,
            averageProductivity: 85
          }
        },
        {
          id: 'block-2',
          name: 'Revisão Semanal',
          type: 'review',
          duration: 60,
          recurrence: 'weekly',
          startTime: '17:00',
          weekDay: 5, // Sexta-feira
          isActive: true,
          tasks: [],
          description: 'Revisão semanal de progresso e planejamento',
          createdAt: new Date().toISOString(),
          stats: {
            completedSessions: 8,
            totalSessions: 10,
            averageProductivity: 92
          }
        },
        {
          id: 'block-3',
          name: 'Aprendizado Contínuo',
          type: 'learning',
          duration: 90,
          recurrence: 'daily',
          startTime: '14:00',
          isActive: false,
          tasks: [],
          description: 'Tempo dedicado para estudos e desenvolvimento pessoal',
          createdAt: new Date().toISOString(),
          stats: {
            completedSessions: 5,
            totalSessions: 15,
            averageProductivity: 70
          }
        }
      ];
      setBlocks(exampleBlocks);
      localStorage.setItem('day-one-task-blocks', JSON.stringify(exampleBlocks));
    }
  }, []);

  // Salvar blocos quando houver mudanças
  useEffect(() => {
    if (blocks.length > 0) {
      localStorage.setItem('day-one-task-blocks', JSON.stringify(blocks));
    }
  }, [blocks]);

  const toggleBlockActive = (blockId) => {
    setBlocks(prev => prev.map(block => 
      block.id === blockId 
        ? { ...block, isActive: !block.isActive }
        : block
    ));
  };

  const startBlock = (blockId) => {
    setActiveBlocks(prev => new Set([...prev, blockId]));
    
    // Simular início de sessão
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      console.log(`Iniciando bloco: ${block.name} por ${block.duration} minutos`);
      
      // Atualizar estatísticas
      setBlocks(prev => prev.map(b => 
        b.id === blockId 
          ? { 
              ...b, 
              stats: { 
                ...b.stats, 
                totalSessions: b.stats.totalSessions + 1 
              } 
            }
          : b
      ));
    }
  };

  const stopBlock = (blockId) => {
    setActiveBlocks(prev => {
      const newSet = new Set(prev);
      newSet.delete(blockId);
      return newSet;
    });
    
    // Simular conclusão de sessão
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      console.log(`Parando bloco: ${block.name}`);
      
      // Atualizar estatísticas (simular conclusão)
      setBlocks(prev => prev.map(b => 
        b.id === blockId 
          ? { 
              ...b, 
              stats: { 
                ...b.stats, 
                completedSessions: b.stats.completedSessions + 1 
              } 
            }
          : b
      ));
    }
  };

  const duplicateBlock = (blockId) => {
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      const newBlock = {
        ...block,
        id: `block-${Date.now()}`,
        name: `${block.name} (Cópia)`,
        createdAt: new Date().toISOString(),
        stats: {
          completedSessions: 0,
          totalSessions: 0,
          averageProductivity: 0
        }
      };
      setBlocks(prev => [...prev, newBlock]);
    }
  };

  const deleteBlock = (blockId) => {
    setBlocks(prev => prev.filter(b => b.id !== blockId));
    setActiveBlocks(prev => {
      const newSet = new Set(prev);
      newSet.delete(blockId);
      return newSet;
    });
  };

  const getNextOccurrence = (block) => {
    const now = new Date();
    const [hours, minutes] = block.startTime.split(':').map(Number);
    
    let nextDate = new Date();
    nextDate.setHours(hours, minutes, 0, 0);
    
    if (block.recurrence === 'daily') {
      if (nextDate <= now) {
        nextDate.setDate(nextDate.getDate() + 1);
      }
    } else if (block.recurrence === 'weekly') {
      const targetDay = block.weekDay || 1; // Segunda-feira por padrão
      const currentDay = nextDate.getDay();
      const daysUntilTarget = (targetDay - currentDay + 7) % 7;
      
      if (daysUntilTarget === 0 && nextDate <= now) {
        nextDate.setDate(nextDate.getDate() + 7);
      } else {
        nextDate.setDate(nextDate.getDate() + daysUntilTarget);
      }
    } else if (block.recurrence === 'monthly') {
      if (nextDate <= now) {
        nextDate.setMonth(nextDate.getMonth() + 1);
      }
    }
    
    return nextDate;
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h${mins > 0 ? ` ${mins}min` : ''}`;
    }
    return `${mins}min`;
  };

  const getCompletionRate = (stats) => {
    if (stats.totalSessions === 0) return 0;
    return Math.round((stats.completedSessions / stats.totalSessions) * 100);
  };

  const BlockCard = ({ block }) => {
    const isActive = activeBlocks.has(block.id);
    const blockType = BLOCK_TYPES[block.type];
    const nextOccurrence = getNextOccurrence(block);
    const completionRate = getCompletionRate(block.stats);
    
    return (
      <Card className={cn(
        "transition-all duration-200 hover:shadow-md",
        isActive && "ring-2 ring-primary shadow-lg",
        !block.isActive && "opacity-60"
      )}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn("w-4 h-4 rounded-full", blockType.color)} />
              <div>
                <CardTitle className="text-lg">{block.name}</CardTitle>
                <p className="text-sm text-muted-foreground">{blockType.label}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={block.isActive}
                onCheckedChange={() => toggleBlockActive(block.id)}
                size="sm"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedBlock(block)}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {block.description}
          </p>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>{formatDuration(block.duration)}</span>
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-muted-foreground" />
              <span>{RECURRENCE_PATTERNS[block.recurrence].label}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>{nextOccurrence.toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })}</span>
            </div>
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-muted-foreground" />
              <span>{block.tasks?.length || 0} tarefas</span>
            </div>
          </div>
          
          {/* Estatísticas */}
          <div className="pt-3 border-t">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-muted-foreground">Taxa de Conclusão</span>
              <span className="font-medium">{completionRate}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className={cn("h-2 rounded-full transition-all", blockType.color)}
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>{block.stats.completedSessions} concluídas</span>
              <span>{block.stats.totalSessions} total</span>
            </div>
          </div>
          
          {/* Ações */}
          <div className="flex gap-2">
            {isActive ? (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => stopBlock(block.id)}
                className="flex-1"
              >
                <Pause className="h-4 w-4 mr-2" />
                Parar
              </Button>
            ) : (
              <Button
                onClick={() => startBlock(block.id)}
                disabled={!block.isActive}
                size="sm"
                className="flex-1"
              >
                <Play className="h-4 w-4 mr-2" />
                Iniciar
              </Button>
            )}
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => duplicateBlock(block.id)}
            >
              <Copy className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => deleteBlock(block.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const activeBlocksList = blocks.filter(block => activeBlocks.has(block.id));
  const upcomingBlocks = blocks
    .filter(block => block.isActive)
    .sort((a, b) => getNextOccurrence(a) - getNextOccurrence(b))
    .slice(0, 5);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold">Blocos Repetitivos</h1>
          {activeBlocksList.length > 0 && (
            <Badge variant="default" className="bg-green-500">
              {activeBlocksList.length} ativo{activeBlocksList.length > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
        
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Bloco
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <Tabs defaultValue="blocks" className="h-full">
          <div className="border-b px-4">
            <TabsList>
              <TabsTrigger value="blocks">Meus Blocos</TabsTrigger>
              <TabsTrigger value="active">Ativos Agora</TabsTrigger>
              <TabsTrigger value="upcoming">Próximos</TabsTrigger>
              <TabsTrigger value="stats">Estatísticas</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="blocks" className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {blocks.map(block => (
                <BlockCard key={block.id} block={block} />
              ))}
              
              {blocks.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <RotateCcw className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Nenhum bloco criado</h3>
                  <p className="text-muted-foreground mb-4">
                    Crie blocos repetitivos para organizar seu tempo de forma consistente.
                  </p>
                  <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Primeiro Bloco
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="active" className="p-4">
            {activeBlocksList.length > 0 ? (
              <div className="space-y-4">
                {activeBlocksList.map(block => {
                  const blockType = BLOCK_TYPES[block.type];
                  return (
                    <Card key={block.id} className="border-l-4 border-l-green-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={cn("w-3 h-3 rounded-full animate-pulse", blockType.color)} />
                            <div>
                              <h3 className="font-medium">{block.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {formatDuration(block.duration)} • {blockType.label}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => stopBlock(block.id)}
                          >
                            <Pause className="h-4 w-4 mr-2" />
                            Parar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Play className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Nenhum bloco ativo</h3>
                <p className="text-muted-foreground">
                  Inicie um bloco para começar uma sessão focada de trabalho.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="p-4">
            <div className="space-y-3">
              {upcomingBlocks.map(block => {
                const blockType = BLOCK_TYPES[block.type];
                const nextOccurrence = getNextOccurrence(block);
                const timeUntil = nextOccurrence - currentTime;
                const hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
                const minutesUntil = Math.floor((timeUntil % (1000 * 60 * 60)) / (1000 * 60));
                
                return (
                  <Card key={block.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-3 h-3 rounded-full", blockType.color)} />
                          <div>
                            <h3 className="font-medium">{block.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {nextOccurrence.toLocaleString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            {hoursUntil > 0 ? `${hoursUntil}h ` : ''}{minutesUntil}min
                          </p>
                          <p className="text-xs text-muted-foreground">restantes</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              
              {upcomingBlocks.length === 0 && (
                <div className="text-center py-12">
                  <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Nenhum bloco agendado</h3>
                  <p className="text-muted-foreground">
                    Ative alguns blocos para ver os próximos agendamentos.
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="stats" className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <BarChart3 className="h-4 w-4 text-blue-500" />
                    <span className="text-sm font-medium">Total de Blocos</span>
                  </div>
                  <p className="text-2xl font-bold">{blocks.length}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">Sessões Concluídas</span>
                  </div>
                  <p className="text-2xl font-bold">
                    {blocks.reduce((sum, block) => sum + block.stats.completedSessions, 0)}
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-orange-500" />
                    <span className="text-sm font-medium">Taxa Média</span>
                  </div>
                  <p className="text-2xl font-bold">
                    {blocks.length > 0 
                      ? Math.round(blocks.reduce((sum, block) => sum + getCompletionRate(block.stats), 0) / blocks.length)
                      : 0}%
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Desempenho por Bloco</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {blocks.map(block => {
                    const blockType = BLOCK_TYPES[block.type];
                    const completionRate = getCompletionRate(block.stats);
                    
                    return (
                      <div key={block.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={cn("w-3 h-3 rounded-full", blockType.color)} />
                            <span className="font-medium">{block.name}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {block.stats.completedSessions}/{block.stats.totalSessions} ({completionRate}%)
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className={cn("h-2 rounded-full transition-all", blockType.color)}
                            style={{ width: `${completionRate}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
