import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Identyfikator roboczy: zmienić przed pierwszą publikacją w Google Play (potem nie da się go zmienić).
  appId: 'pl.postro.sudoku',
  appName: 'Sudoku',
  webDir: 'dist',
  android: {
    // Gra nie korzysta z internetu: nie dodajemy uprawnienia INTERNET (patrz README).
  },
};

export default config;
