import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.adaptivepomodoro.app',
  appName: 'Adaptive Pomodoro',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#121e30',
  },
  android: {
    backgroundColor: '#121e30',
  },
};

export default config;
