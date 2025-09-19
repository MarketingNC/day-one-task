import React from 'react';
import { usePWA } from '@/hooks/usePWA';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Wifi, 
  WifiOff, 
  Download, 
  RefreshCw, 
  Bell, 
  Smartphone,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function PWAStatus() {
  const {
    isOnline,
    isInstalled,
    canInstall,
    updateAvailable,
    installApp,
    reloadApp,
    requestNotificationPermission
  } = usePWA();

  const handleInstall = async () => {
    const success = await installApp();
    if (success) {
      console.log('App installed successfully');
    }
  };

  const handleNotificationPermission = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      console.log('Notification permission granted');
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2">
      {/* Status de Conexão */}
      <Card className={cn(
        "transition-all duration-300",
        isOnline ? "border-green-200 bg-green-50 dark:bg-green-950/20" : "border-red-200 bg-red-50 dark:bg-red-950/20"
      )}>
        <CardContent className="p-3">
          <div className="flex items-center gap-2">
            {isOnline ? (
              <>
                <Wifi className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700 dark:text-green-400">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium text-red-700 dark:text-red-400">Offline</span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Atualização Disponível */}
      {updateAvailable && (
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700 dark:text-blue-400">
                  Atualização disponível
                </span>
              </div>
              <Button size="sm" onClick={reloadApp} className="h-6 px-2 text-xs">
                Atualizar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instalação do App */}
      {canInstall && !isInstalled && (
        <Card className="border-purple-200 bg-purple-50 dark:bg-purple-950/20">
          <CardContent className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-700 dark:text-purple-400">
                  Instalar App
                </span>
              </div>
              <Button size="sm" onClick={handleInstall} className="h-6 px-2 text-xs">
                <Download className="h-3 w-3 mr-1" />
                Instalar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status de Instalação */}
      {isInstalled && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-950/20">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-green-700 dark:text-green-400">
                App Instalado
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Permissão de Notificações */}
      {isInstalled && Notification.permission === 'default' && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
          <CardContent className="p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-700 dark:text-orange-400">
                  Ativar notificações
                </span>
              </div>
              <Button size="sm" onClick={handleNotificationPermission} className="h-6 px-2 text-xs">
                Ativar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Componente para mostrar indicadores PWA na interface
export function PWAIndicators() {
  const { isOnline, isInstalled } = usePWA();

  return (
    <div className="flex items-center gap-2">
      {/* Indicador de Status Online/Offline */}
      <Badge 
        variant={isOnline ? "default" : "destructive"}
        className="text-xs"
      >
        {isOnline ? (
          <>
            <Wifi className="h-3 w-3 mr-1" />
            Online
          </>
        ) : (
          <>
            <WifiOff className="h-3 w-3 mr-1" />
            Offline
          </>
        )}
      </Badge>

      {/* Indicador de App Instalado */}
      {isInstalled && (
        <Badge variant="secondary" className="text-xs">
          <Smartphone className="h-3 w-3 mr-1" />
          PWA
        </Badge>
      )}
    </div>
  );
}

// Componente para configurações PWA
export function PWASettings() {
  const {
    isOnline,
    isInstalled,
    canInstall,
    installApp,
    requestNotificationPermission,
    clearCache
  } = usePWA();

  const handleClearCache = async () => {
    const success = await clearCache();
    if (success) {
      alert('Cache limpo com sucesso! A página será recarregada.');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Configurações PWA</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status */}
        <Card>
          <CardContent className="p-4">
            <h4 className="font-medium mb-3">Status do App</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Conexão</span>
                <Badge variant={isOnline ? "default" : "destructive"}>
                  {isOnline ? "Online" : "Offline"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Instalado</span>
                <Badge variant={isInstalled ? "default" : "secondary"}>
                  {isInstalled ? "Sim" : "Não"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Notificações</span>
                <Badge variant={
                  Notification.permission === 'granted' ? "default" :
                  Notification.permission === 'denied' ? "destructive" : "secondary"
                }>
                  {Notification.permission === 'granted' ? "Ativadas" :
                   Notification.permission === 'denied' ? "Negadas" : "Pendente"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ações */}
        <Card>
          <CardContent className="p-4">
            <h4 className="font-medium mb-3">Ações</h4>
            <div className="space-y-2">
              {canInstall && !isInstalled && (
                <Button onClick={installApp} className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Instalar App
                </Button>
              )}
              
              {Notification.permission !== 'granted' && (
                <Button 
                  onClick={requestNotificationPermission} 
                  variant="outline"
                  className="w-full justify-start"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Ativar Notificações
                </Button>
              )}
              
              <Button 
                onClick={handleClearCache} 
                variant="outline"
                className="w-full justify-start"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Limpar Cache
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Informações Técnicas */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-medium mb-3">Informações Técnicas</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Service Worker:</span>
              <span className="ml-2">
                {'serviceWorker' in navigator ? 'Suportado' : 'Não suportado'}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Cache API:</span>
              <span className="ml-2">
                {'caches' in window ? 'Suportado' : 'Não suportado'}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Background Sync:</span>
              <span className="ml-2">
                {'sync' in window.ServiceWorkerRegistration?.prototype ? 'Suportado' : 'Não suportado'}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Push API:</span>
              <span className="ml-2">
                {'PushManager' in window ? 'Suportado' : 'Não suportado'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
