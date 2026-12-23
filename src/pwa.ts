// Offline support: registers the service worker and keeps track of install and connection state.
import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function registerServiceWorker(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // show our own Install button instead of the browser's mini-bar
    deferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });

  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is an extra; the site works normally without it.
    });
  });
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type === 'OFFLINE_READY') {
      window.dispatchEvent(new CustomEvent('ainet:offline-ready', { detail: e.data }));
    }
  });
  // Ask the browser not to clear the saved copy when storage runs low (granted to installed apps).
  navigator.storage?.persisted?.().then((p) => p || navigator.storage.persist()).catch(() => {});
}

export function isStandalone(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIos(): boolean {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/** Whether the app can be installed, and a function that installs it (Chrome, Edge, Android). */
export function useInstallPrompt(): { canInstall: boolean; install: () => Promise<void> } {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return {
    canInstall: deferredPrompt !== null,
    install: async () => {
      if (!deferredPrompt) return;
      const p = deferredPrompt;
      deferredPrompt = null;
      notify();
      await p.prompt();
      await p.userChoice.catch(() => undefined);
    },
  };
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

/** True for a few seconds after the whole site has been saved for offline reading. */
export function useOfflineReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const h = () => {
      setReady(true);
      clearTimeout(t);
      t = setTimeout(() => setReady(false), 6000);
    };
    window.addEventListener('ainet:offline-ready', h);
    return () => {
      window.removeEventListener('ainet:offline-ready', h);
      clearTimeout(t);
    };
  }, []);
  return ready;
}
