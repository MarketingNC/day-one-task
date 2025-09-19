import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import googleCalendarService from '@/services/googleCalendarService';
import clickupService from '@/services/clickupService';
import { 
  Calendar,
  CheckSquare,
  Settings,
  Sync,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  RefreshCw,
  Download,
  Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function IntegrationSettings() {
  const [googleCalendarStatus, setGoogleCalendarStatus] = useState({
    connected: false,
    loading: false,
    lastSync: null
  });

  const [clickupStatus, setClickupStatus] = useState({
    connected: false,
    loading: false,
    lastSync: null,
    workspaces: []
  });

  const [syncSettings, setSyncSettings] = useState({
    autoSync: true,
    syncInterval: 30, // minutos
    syncCalendarToTasks: true,
    syncTasksToCalendar: false,
    syncClickUpTasks: true,
    selectedWorkspace: null,
    selectedLists: []
  });

  const [syncStats, setSyncStats] = useState({
    totalSynced: 0,
    lastSyncTime: null,
    errors: []
  });

  useEffect(() => {
    initializeIntegrations();
  }, []);

  const initializeIntegrations = async () => {
    // Inicializar Google Calendar
    try {
      await googleCalendarService.initialize();
      setGoogleCalendarStatus(prev => ({
        ...prev,
        connected: googleCalendarService.isSignedIn
      }));
    } catch (error) {
      console.error('Erro ao inicializar Google Calendar:', error);
    }

    // Inicializar ClickUp
    try {
      await clickupService.initialize();
      const workspaces = await clickupService.getWorkspaces();
      setClickupStatus(prev => ({
        ...prev,
        connected: !!clickupService.apiToken,
        workspaces
      }));
    } catch (error) {
      console.error('Erro ao inicializar ClickUp:', error);
    }
  };

  const handleGoogleCalendarConnect = async () => {
    setGoogleCalendarStatus(prev => ({ ...prev, loading: true }));
    
    try {
      const result = await googleCalendarService.signIn();
      setGoogleCalendarStatus(prev => ({
        ...prev,
        connected: result.success,
        loading: false,
        lastSync: result.success ? new Date() : null
      }));
    } catch (error) {
      console.error('Erro ao conectar Google Calendar:', error);
      setGoogleCalendarStatus(prev => ({ ...prev, loading: false }));
    }
  };

  const handleGoogleCalendarDisconnect = async () => {
    try {
      await googleCalendarService.signOut();
      setGoogleCalendarStatus(prev => ({
        ...prev,
        connected: false,
        lastSync: null
      }));
    } catch (error) {
      console.error('Erro ao desconectar Google Calendar:', error);
    }
  };

  const handleClickUpConnect = async () => {
    setClickupStatus(prev => ({ ...prev, loading: true }));
    
    // Em um ambiente real, isso abriria um modal para inserir o token da API
    // Por enquanto, simular conexão
    setTimeout(() => {
      setClickupStatus(prev => ({
        ...prev,
        connected: true,
        loading: false,
        lastSync: new Date()
      }));
    }, 2000);
  };

  const handleSyncNow = async (service) => {
    if (service === 'google-calendar') {
      setGoogleCalendarStatus(prev => ({ ...prev, loading: true }));
      
      try {
        // Simular sincronização
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setGoogleCalendarStatus(prev => ({
          ...prev,
          loading: false,
          lastSync: new Date()
        }));
        
        setSyncStats(prev => ({
          ...prev,
          totalSynced: prev.totalSynced + Math.floor(Math.random() * 10) + 1,
          lastSyncTime: new Date()
        }));
      } catch (error) {
        setGoogleCalendarStatus(prev => ({ ...prev, loading: false }));
      }
    } else if (service === 'clickup') {
      setClickupStatus(prev => ({ ...prev, loading: true }));
      
      try {
        // Simular sincronização
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setClickupStatus(prev => ({
          ...prev,
          loading: false,
          lastSync: new Date()
        }));
        
        setSyncStats(prev => ({
          ...prev,
          totalSynced: prev.totalSynced + Math.floor(Math.random() * 15) + 1,
          lastSyncTime: new Date()
        }));
      } catch (error) {
        setClickupStatus(prev => ({ ...prev, loading: false }));
      }
    }
  };

  const formatLastSync = (date) => {
    if (!date) return 'Nunca';
    
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Agora mesmo';
    if (minutes < 60) return `${minutes} min atrás`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h atrás`;
    
    const days = Math.floor(hours / 24);
    return `${days} dias atrás`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Integrações</h2>
        <p className="text-muted-foreground">
          Conecte o Day One-Task com suas ferramentas favoritas para uma experiência mais integrada.
        </p>
      </div>

      <Tabs defaultValue="services" className="space-y-4">
        <TabsList>
          <TabsTrigger value="services">Serviços</TabsTrigger>
          <TabsTrigger value="sync">Sincronização</TabsTrigger>
          <TabsTrigger value="stats">Estatísticas</TabsTrigger>
        </TabsList>

        <TabsContent value="services" className="space-y-4">
          {/* Google Calendar */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                    <Calendar className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <CardTitle>Google Calendar</CardTitle>
                    <CardDescription>
                      Sincronize suas tarefas com o Google Calendar
                    </CardDescription>
                  </div>
                </div>
                <Badge 
                  variant={googleCalendarStatus.connected ? "default" : "secondary"}
                  className={cn(
                    googleCalendarStatus.connected && "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                  )}
                >
                  {googleCalendarStatus.connected ? (
                    <><CheckCircle className="h-3 w-3 mr-1" /> Conectado</>
                  ) : (
                    <><AlertCircle className="h-3 w-3 mr-1" /> Desconectado</>
                  )}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Status da Conexão</p>
                  <p className="text-sm text-muted-foreground">
                    Última sincronização: {formatLastSync(googleCalendarStatus.lastSync)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {googleCalendarStatus.connected ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSyncNow('google-calendar')}
                        disabled={googleCalendarStatus.loading}
                      >
                        {googleCalendarStatus.loading ? (
                          <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                        ) : (
                          <Sync className="h-4 w-4 mr-2" />
                        )}
                        Sincronizar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleGoogleCalendarDisconnect}
                      >
                        Desconectar
                      </Button>
                    </>
                  ) : (
                    <Button
                      onClick={handleGoogleCalendarConnect}
                      disabled={googleCalendarStatus.loading}
                      size="sm"
                    >
                      {googleCalendarStatus.loading ? (
                        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <ExternalLink className="h-4 w-4 mr-2" />
                      )}
                      Conectar
                    </Button>
                  )}
                </div>
              </div>

              {googleCalendarStatus.connected && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sync-to-calendar">Criar eventos no calendário</Label>
                    <Switch
                      id="sync-to-calendar"
                      checked={syncSettings.syncTasksToCalendar}
                      onCheckedChange={(checked) =>
                        setSyncSettings(prev => ({ ...prev, syncTasksToCalendar: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sync-from-calendar">Importar eventos como tarefas</Label>
                    <Switch
                      id="sync-from-calendar"
                      checked={syncSettings.syncCalendarToTasks}
                      onCheckedChange={(checked) =>
                        setSyncSettings(prev => ({ ...prev, syncCalendarToTasks: checked }))
                      }
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* ClickUp */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                    <CheckSquare className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle>ClickUp</CardTitle>
                    <CardDescription>
                      Importe e sincronize tarefas do ClickUp
                    </CardDescription>
                  </div>
                </div>
                <Badge 
                  variant={clickupStatus.connected ? "default" : "secondary"}
                  className={cn(
                    clickupStatus.connected && "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                  )}
                >
                  {clickupStatus.connected ? (
                    <><CheckCircle className="h-3 w-3 mr-1" /> Conectado</>
                  ) : (
                    <><AlertCircle className="h-3 w-3 mr-1" /> Desconectado</>
                  )}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Status da Conexão</p>
                  <p className="text-sm text-muted-foreground">
                    Última sincronização: {formatLastSync(clickupStatus.lastSync)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {clickupStatus.connected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSyncNow('clickup')}
                      disabled={clickupStatus.loading}
                    >
                      {clickupStatus.loading ? (
                        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Sync className="h-4 w-4 mr-2" />
                      )}
                      Sincronizar
                    </Button>
                  ) : (
                    <Button
                      onClick={handleClickUpConnect}
                      disabled={clickupStatus.loading}
                      size="sm"
                    >
                      {clickupStatus.loading ? (
                        <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <ExternalLink className="h-4 w-4 mr-2" />
                      )}
                      Conectar
                    </Button>
                  )}
                </div>
              </div>

              {clickupStatus.connected && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sync-clickup-tasks">Importar tarefas do ClickUp</Label>
                    <Switch
                      id="sync-clickup-tasks"
                      checked={syncSettings.syncClickUpTasks}
                      onCheckedChange={(checked) =>
                        setSyncSettings(prev => ({ ...prev, syncClickUpTasks: checked }))
                      }
                    />
                  </div>
                  {clickupStatus.workspaces.length > 0 && (
                    <div className="space-y-2">
                      <Label>Workspace</Label>
                      <select className="w-full p-2 border rounded-md bg-background">
                        <option value="">Selecionar workspace...</option>
                        {clickupStatus.workspaces.map(workspace => (
                          <option key={workspace.id} value={workspace.id}>
                            {workspace.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurações de Sincronização</CardTitle>
              <CardDescription>
                Configure como e quando as integrações devem sincronizar dados
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="auto-sync">Sincronização Automática</Label>
                  <p className="text-sm text-muted-foreground">
                    Sincronizar automaticamente em intervalos regulares
                  </p>
                </div>
                <Switch
                  id="auto-sync"
                  checked={syncSettings.autoSync}
                  onCheckedChange={(checked) =>
                    setSyncSettings(prev => ({ ...prev, autoSync: checked }))
                  }
                />
              </div>

              {syncSettings.autoSync && (
                <div className="space-y-2">
                  <Label htmlFor="sync-interval">Intervalo de Sincronização (minutos)</Label>
                  <Input
                    id="sync-interval"
                    type="number"
                    min="5"
                    max="1440"
                    value={syncSettings.syncInterval}
                    onChange={(e) =>
                      setSyncSettings(prev => ({ ...prev, syncInterval: parseInt(e.target.value) }))
                    }
                    className="w-32"
                  />
                </div>
              )}

              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium">Ações de Sincronização</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button variant="outline" className="justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Importar Todos os Dados
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Upload className="h-4 w-4 mr-2" />
                    Exportar para Serviços
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Sincronização Completa
                  </Button>
                  <Button variant="outline" className="justify-start">
                    <Settings className="h-4 w-4 mr-2" />
                    Configurações Avançadas
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Sincronizado</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{syncStats.totalSynced}</div>
                <p className="text-xs text-muted-foreground">itens sincronizados</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Última Sincronização</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatLastSync(syncStats.lastSyncTime)}
                </div>
                <p className="text-xs text-muted-foreground">última atualização</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">Ativo</div>
                <p className="text-xs text-muted-foreground">todas as integrações</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Histórico de Sincronização</CardTitle>
              <CardDescription>
                Últimas atividades de sincronização
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { service: 'Google Calendar', action: 'Importação', items: 5, time: '2 min atrás', status: 'success' },
                  { service: 'ClickUp', action: 'Sincronização', items: 12, time: '15 min atrás', status: 'success' },
                  { service: 'Google Calendar', action: 'Exportação', items: 3, time: '1h atrás', status: 'success' },
                  { service: 'ClickUp', action: 'Importação', items: 8, time: '2h atrás', status: 'warning' }
                ].map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        activity.status === 'success' && "bg-green-500",
                        activity.status === 'warning' && "bg-yellow-500",
                        activity.status === 'error' && "bg-red-500"
                      )} />
                      <div>
                        <p className="font-medium">{activity.service}</p>
                        <p className="text-sm text-muted-foreground">
                          {activity.action} • {activity.items} itens
                        </p>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
