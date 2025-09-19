import { useState, useEffect } from 'react';

export function usePWA() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    // Detectar status de conexão
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Detectar se o app está instalado
    const checkIfInstalled = () => {
      if (window.matchMedia('(display-mode: standalone)').matches || 
          window.navigator.standalone === true) {
        setIsInstalled(true);
      }
    };

    checkIfInstalled();

    // Detectar prompt de instalação
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    // Detectar quando o app foi instalado
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Detectar atualizações do service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        setUpdateAvailable(true);
      });
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) return false;

    try {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      
      if (choiceResult.outcome === 'accepted') {
        setDeferredPrompt(null);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error installing app:', error);
      return false;
    }
  };

  const reloadApp = () => {
    window.location.reload();
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  };

  const showNotification = (title, options = {}) => {
    if (Notification.permission === 'granted') {
      const notification = new Notification(title, {
        icon: '/icon-192x192.png',
        badge: '/icon-192x192.png',
        ...options
      });

      return notification;
    }
    return null;
  };

  const registerBackgroundSync = (tag) => {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
      navigator.serviceWorker.ready.then((registration) => {
        return registration.sync.register(tag);
      }).catch((error) => {
        console.error('Background sync registration failed:', error);
      });
    }
  };

  const cacheResource = async (url) => {
    if ('caches' in window) {
      try {
        const cache = await caches.open('day-one-task-dynamic-v1.0.0');
        await cache.add(url);
        return true;
      } catch (error) {
        console.error('Failed to cache resource:', error);
        return false;
      }
    }
    return false;
  };

  const clearCache = async () => {
    if ('caches' in window) {
      try {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(cacheName => caches.delete(cacheName))
        );
        return true;
      } catch (error) {
        console.error('Failed to clear cache:', error);
        return false;
      }
    }
    return false;
  };

  return {
    isOnline,
    isInstalled,
    canInstall: !!deferredPrompt,
    updateAvailable,
    installApp,
    reloadApp,
    requestNotificationPermission,
    showNotification,
    registerBackgroundSync,
    cacheResource,
    clearCache
  };
}

// Hook para gerenciar dados offline
export function useOfflineData(key, defaultValue = null) {
  const [data, setData] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [key]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Tentar carregar do localStorage primeiro
      const localData = localStorage.getItem(key);
      if (localData) {
        setData(JSON.parse(localData));
      }

      // Se online, tentar carregar dados atualizados
      if (navigator.onLine) {
        // Aqui você faria a requisição para a API
        // const response = await fetch(`/api/${key}`);
        // const freshData = await response.json();
        // setData(freshData);
        // localStorage.setItem(key, JSON.stringify(freshData));
      }
    } catch (error) {
      console.error('Error loading offline data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = (newData) => {
    try {
      setData(newData);
      localStorage.setItem(key, JSON.stringify(newData));

      // Se offline, marcar para sincronização posterior
      if (!navigator.onLine) {
        const pendingSync = JSON.parse(localStorage.getItem('pendingSync') || '[]');
        pendingSync.push({
          key,
          data: newData,
          timestamp: Date.now(),
          action: 'update'
        });
        localStorage.setItem('pendingSync', JSON.stringify(pendingSync));
      }
    } catch (error) {
      console.error('Error saving offline data:', error);
    }
  };

  const syncData = async () => {
    if (!navigator.onLine) return false;

    try {
      const pendingSync = JSON.parse(localStorage.getItem('pendingSync') || '[]');
      const itemsToSync = pendingSync.filter(item => item.key === key);

      for (const item of itemsToSync) {
        // Aqui você faria a sincronização com a API
        // await fetch(`/api/${item.key}`, {
        //   method: 'POST',
        //   body: JSON.stringify(item.data)
        // });
        
        console.log('Syncing item:', item);
      }

      // Remover itens sincronizados
      const remainingSync = pendingSync.filter(item => item.key !== key);
      localStorage.setItem('pendingSync', JSON.stringify(remainingSync));

      return true;
    } catch (error) {
      console.error('Error syncing data:', error);
      return false;
    }
  };

  return {
    data,
    isLoading,
    saveData,
    syncData,
    refresh: loadData
  };
}
