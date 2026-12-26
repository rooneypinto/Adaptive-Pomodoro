/** System notifications for the end of focus and of breaks. No server, no push. */
export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  try {
    return (await Notification.requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

export async function showNotification(title: string, body: string): Promise<void> {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  const options = { body, tag: 'adaptive-pomodoro', icon: './icons/icon-192.png' };
  try {
    // Android Chrome and installed iOS web apps only allow notifications through the service worker.
    // The desktop app replaces `Notification` with the system one, so it skips the service worker.
    const registration =
      '__TAURI_INTERNALS__' in window ? undefined : await navigator.serviceWorker?.getRegistration();
    if (registration?.active) await registration.showNotification(title, options);
    else new Notification(title, options);
  } catch {
    // A missing notification must never interrupt the timer.
  }
}
