import { AppConfig } from '@/types';

const DEFAULT_CONFIG: AppConfig = {
  defaultProvider: 'anthropic',
  defaultModel: 'claude-3-5-sonnet-20241022',
  defaultTemperature: 1,
  defaultMaxTokens: 1024,
};

const STORAGE_KEY = 'parable-pm-config';

export class ConfigManager {
  static getConfig(): AppConfig {
    if (typeof window === 'undefined') {
      return DEFAULT_CONFIG;
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Error reading config from localStorage:', error);
    }

    return DEFAULT_CONFIG;
  }

  static saveConfig(config: Partial<AppConfig>): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const current = this.getConfig();
      const updated = { ...current, ...config };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving config to localStorage:', error);
    }
  }

  static resetConfig(): void {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error resetting config:', error);
    }
  }
}

