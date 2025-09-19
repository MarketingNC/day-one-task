import React, { useState, useEffect } from 'react';
import { useAppStore, useMoodStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  Legend
} from 'recharts';
import { 
  Calendar,
  Clock,
  Target,
  TrendingUp,
  TrendingDown,
  Zap,
  Heart,
  Brain,
  Activity,
  CheckCircle,
  AlertCircle,
  Plus,
  Filter,
  Download,
  Share,
  Settings,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

const MOOD_EMOJIS = {
  1: '😢',
  2: '😕',
  3: '😐',
  4: '🙂',
  5: '😊'
};

const ENERGY_COLORS = {
  1: '#ef4444',
  2: '#f97316',
  3: '#eab308',
  4: '#22c55e',
  5: '#10b981'
};

const MOTIVATION_COLORS = {
  1: '#6b7280',
  2: '#9ca3af',
  3: '#3b82f6',
  4: '#8b5cf6',
  5: '#ec4899'
};

export function EnhancedDashboard() {
  const { tasks, projects, user } = useAppStore();
  const { moodEntries, addMoodEntry } = useMoodStore();
  const [selectedPeriod, setSelectedPeriod] = useState('week'); // week, month, quarter
  const [dashboardView, setDashboardView] = useState('overview'); // overview, analytics, insights
  const [quickMood, setQuickMood] = useState({ mood: 3, energy: 3, motivation: 3 });

  // Calcular estatísticas do período
  const periodStats = React.useMemo(() => {
    const now = new Date();
    let startDate;
    
    switch (selectedPeriod) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const periodTasks = tasks.filter(task => 
      new Date(task.created_at) >= startDate
    );

    const completedTasks = periodTasks.filter(task => task.status === 'done');
    const overdueTasks = tasks.filter(task => 
      task.due_date && 
      new Date(task.due_date) < now && 
      task.status !== 'done'
    );

    const periodMoods = moodEntries.filter(entry => 
      new Date(entry.date) >= startDate
    );

    const avgMood = periodMoods.length > 0 
      ? periodMoods.reduce((sum, entry) => sum + entry.mood, 0) / periodMoods.length 
      : 3;
    
    const avgEnergy = periodMoods.length > 0 
      ? periodMoods.reduce((sum, entry) => sum + entry.energy, 0) / periodMoods.length 
      : 3;
    
    const avgMotivation = periodMoods.length > 0 
      ? periodMoods.reduce((sum, entry) => sum + entry.motivation, 0) / periodMoods.length 
      : 3;

    return {
      totalTasks: periodTasks.length,
      completedTasks: completedTasks.length,
      completionRate: periodTasks.length > 0 ? (completedTasks.length / periodTasks.length) * 100 : 0,
      overdueTasks: overdueTasks.length,
      avgMood: Math.round(avgMood * 10) / 10,
      avgEnergy: Math.round(avgEnergy * 10) / 10,
      avgMotivation: Math.round(avgMotivation * 10) / 10,
      moodEntries: periodMoods.length
    };
  }, [tasks, moodEntries, selectedPeriod]);

  // Dados para gráficos
  const chartData = React.useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    const dailyData = last7Days.map(date => {
      const dateStr = date.toISOString().split('T')[0];
      const dayTasks = tasks.filter(task => 
        task.created_at.startsWith(dateStr)
      );
      const dayCompleted = dayTasks.filter(task => task.status === 'done');
      const dayMood = moodEntries.find(entry => 
        entry.date.startsWith(dateStr)
      );

      return {
        date: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
        fullDate: dateStr,
        tasks: dayTasks.length,
        completed: dayCompleted.length,
        mood: dayMood?.mood || 0,
        energy: dayMood?.energy || 0,
        motivation: dayMood?.motivation || 0
      };
    });

    return dailyData;
  }, [tasks, moodEntries]);

  // Dados de distribuição de tarefas por tipo
  const taskTypeData = React.useMemo(() => {
    const types = ['research', 'base', 'form', 'deliverable', 'challenge'];
    return types.map(type => ({
      name: type,
      value: tasks.filter(task => task.type === type).length,
      color: {
        research: '#3b82f6',
        base: '#10b981',
        form: '#8b5cf6',
        deliverable: '#f59e0b',
        challenge: '#ef4444'
      }[type]
    }));
  }, [tasks]);

  // Dados de produtividade por projeto
  const projectProductivity = React.useMemo(() => {
    return projects.map(project => {
      const projectTasks = tasks.filter(task => task.project_id === project.id);
      const completedTasks = projectTasks.filter(task => task.status === 'done');
      const completionRate = projectTasks.length > 0 
        ? (completedTasks.length / projectTasks.length) * 100 
        : 0;

      return {
        name: project.name,
        total: projectTasks.length,
        completed: completedTasks.length,
        completion: Math.round(completionRate),
        color: project.color || '#3b82f6'
      };
    });
  }, [tasks, projects]);

  const handleQuickMoodSubmit = () => {
    const today = new Date().toISOString().split('T')[0];
    addMoodEntry({
      date: today,
      mood: quickMood.mood,
      energy: quickMood.energy,
      motivation: quickMood.motivation,
      notes: 'Entrada rápida do dashboard'
    });
  };

  const getInsightMessage = () => {
    const { avgMood, avgEnergy, avgMotivation, completionRate } = periodStats;
    
    if (completionRate > 80 && avgMood >= 4) {
      return {
        type: 'success',
        message: 'Excelente desempenho! Você está mantendo alta produtividade e bem-estar.',
        icon: CheckCircle
      };
    } else if (completionRate < 50 || avgEnergy < 3) {
      return {
        type: 'warning',
        message: 'Considere revisar sua carga de trabalho e focar no bem-estar.',
        icon: AlertCircle
      };
    } else {
      return {
        type: 'info',
        message: 'Bom progresso! Continue mantendo o equilíbrio entre produtividade e bem-estar.',
        icon: TrendingUp
      };
    }
  };

  const insight = getInsightMessage();

  return (
    <div className="space-y-6">
      {/* Header com controles */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Avançado</h1>
          <p className="text-muted-foreground">
            Visão completa da sua produtividade e bem-estar
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border rounded-md bg-background"
          >
            <option value="week">Última Semana</option>
            <option value="month">Último Mês</option>
            <option value="quarter">Último Trimestre</option>
          </select>
          
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </Button>
          
          <Button variant="outline" size="sm">
            <Share className="h-4 w-4 mr-2" />
            Compartilhar
          </Button>
        </div>
      </div>

      {/* Insight Principal */}
      <Card className={cn(
        "border-l-4",
        insight.type === 'success' && "border-l-green-500 bg-green-50 dark:bg-green-950/20",
        insight.type === 'warning' && "border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20",
        insight.type === 'info' && "border-l-blue-500 bg-blue-50 dark:bg-blue-950/20"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <insight.icon className={cn(
              "h-5 w-5",
              insight.type === 'success' && "text-green-600",
              insight.type === 'warning' && "text-yellow-600",
              insight.type === 'info' && "text-blue-600"
            )} />
            <p className="font-medium">{insight.message}</p>
          </div>
        </CardContent>
      </Card>

      {/* Métricas Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Taxa de Conclusão</p>
                <p className="text-2xl font-bold">{Math.round(periodStats.completionRate)}%</p>
                <p className="text-xs text-muted-foreground">
                  {periodStats.completedTasks}/{periodStats.totalTasks} tarefas
                </p>
              </div>
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Humor Médio</p>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{MOOD_EMOJIS[Math.round(periodStats.avgMood)]}</span>
                  <span className="text-2xl font-bold">{periodStats.avgMood}/5</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {periodStats.moodEntries} registros
                </p>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Heart className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Energia Média</p>
                <p className="text-2xl font-bold">{periodStats.avgEnergy}/5</p>
                <Progress 
                  value={periodStats.avgEnergy * 20} 
                  className="w-16 h-2 mt-1"
                />
              </div>
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <Zap className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Motivação Média</p>
                <p className="text-2xl font-bold">{periodStats.avgMotivation}/5</p>
                <Progress 
                  value={periodStats.avgMotivation * 20} 
                  className="w-16 h-2 mt-1"
                />
              </div>
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Brain className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Registro Rápido de Humor */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Registro Rápido de Bem-estar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Humor</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    onClick={() => setQuickMood(prev => ({ ...prev, mood: value }))}
                    className={cn(
                      "p-2 rounded-lg border transition-all",
                      quickMood.mood === value 
                        ? "border-primary bg-primary/10" 
                        : "border-muted hover:border-primary/50"
                    )}
                  >
                    <span className="text-xl">{MOOD_EMOJIS[value]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Energia</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    onClick={() => setQuickMood(prev => ({ ...prev, energy: value }))}
                    className={cn(
                      "w-8 h-8 rounded-lg border transition-all",
                      quickMood.energy === value 
                        ? "border-primary" 
                        : "border-muted hover:border-primary/50"
                    )}
                    style={{
                      backgroundColor: quickMood.energy === value 
                        ? ENERGY_COLORS[value] 
                        : 'transparent'
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Motivação</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(value => (
                  <button
                    key={value}
                    onClick={() => setQuickMood(prev => ({ ...prev, motivation: value }))}
                    className={cn(
                      "w-8 h-8 rounded-lg border transition-all",
                      quickMood.motivation === value 
                        ? "border-primary" 
                        : "border-muted hover:border-primary/50"
                    )}
                    style={{
                      backgroundColor: quickMood.motivation === value 
                        ? MOTIVATION_COLORS[value] 
                        : 'transparent'
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <Button onClick={handleQuickMoodSubmit} className="mt-4">
            <Plus className="h-4 w-4 mr-2" />
            Registrar
          </Button>
        </CardContent>
      </Card>

      {/* Gráficos e Analytics */}
      <Tabs value={dashboardView} onValueChange={setDashboardView}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Gráfico de Produtividade Diária */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Produtividade Diária
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="tasks" fill="#3b82f6" name="Tarefas Criadas" />
                    <Bar dataKey="completed" fill="#10b981" name="Tarefas Concluídas" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Gráfico de Bem-estar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <LineChartIcon className="h-5 w-5" />
                  Tendência de Bem-estar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 5]} />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="mood" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Humor"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="energy" 
                      stroke="#eab308" 
                      strokeWidth={2}
                      name="Energia"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="motivation" 
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      name="Motivação"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Distribuição de Tipos de Tarefa */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChartIcon className="h-5 w-5" />
                  Distribuição por Tipo
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={taskTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {taskTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Produtividade por Projeto */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Progresso por Projeto
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projectProductivity.map((project, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{project.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {project.completed}/{project.total} ({project.completion}%)
                        </span>
                      </div>
                      <Progress value={project.completion} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Padrões Identificados</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Maior produtividade às terças e quartas</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Tarefas de manhã têm 85% mais chance de conclusão</span>
                </div>
                <div className="flex items-center gap-2 p-3 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm">Energia baixa correlaciona com menos tarefas concluídas</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recomendações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium mb-1">Otimize seu cronograma</h4>
                  <p className="text-sm text-muted-foreground">
                    Agende tarefas importantes para terça e quarta-feira de manhã.
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium mb-1">Monitore seu bem-estar</h4>
                  <p className="text-sm text-muted-foreground">
                    Registre humor e energia diariamente para identificar padrões.
                  </p>
                </div>
                <div className="p-3 border rounded-lg">
                  <h4 className="font-medium mb-1">Equilibre tipos de tarefa</h4>
                  <p className="text-sm text-muted-foreground">
                    Alterne entre tarefas criativas e administrativas.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
