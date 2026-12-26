import { useEffect, useState } from 'react';

/**
 * True once a newer service worker takes over an already open page. The page is
 * never reloaded by itself, so a focus session is not interrupted.
 */
export function useWebUpdate(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
    if (!sw) return;
    // The first install also changes the controller, and is not an update.
    let hadController = Boolean(sw.controller);
    const onChange = () => {
      if (hadController) setReady(true);
      hadController = true;
    };
    const check = () => {
      void sw.getRegistration().then((r) => r?.update()).catch(() => undefined);
    };
    sw.addEventListener('controllerchange', onChange);
    const timer = window.setInterval(check, 60 * 60 * 1000);
    return () => {
      sw.removeEventListener('controllerchange', onChange);
      window.clearInterval(timer);
    };
  }, []);

  return ready;
}
