import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.wear.ai',
  appName: 'AI穿搭助手',
  webDir: '../frontend/build',
  bundledWebRuntime: false,
  server: {
    url: 'https://wear-backend.onrender.com',
    cleartext: true
  },
  android: {
    allowMixedContent: true,
    webViewDebuggingEnabled: true,
    buildOptions: {
      keystorePath: './android/app/debug.keystore',
      keystoreAlias: 'androiddebugkey',
      keystorePassword: 'android',
      storePassword: 'android'
    }
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: '#ffffff',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP'
    }
  }
};

export default config;