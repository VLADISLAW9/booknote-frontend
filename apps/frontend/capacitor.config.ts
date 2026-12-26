import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.vladislaw9.booknote',
  appName: 'Booknote',
  webDir: 'mobile/out',
  backgroundColor: '#eaf3ed',
  loggingBehavior: 'none',
  plugins: {
    CapacitorHttp: { enabled: true }
  }
};

export default config;
