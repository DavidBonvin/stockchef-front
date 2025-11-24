// Configuration de l'environnement pour l'application
interface Environment {
  production: boolean;
  apiUrl: string;
  appVersion: string;
  appName: string;
}

export const environment: Environment = {
  production: false,
  apiUrl: import.meta.env.VITE_API_URL || 'https://stockchef-back-production.up.railway.app/api',
  appVersion: '1.0.0',
  appName: 'StockChef'
};

// Pour la production
export const productionEnvironment: Environment = {
  production: true,
  apiUrl: import.meta.env.VITE_API_URL || 'https://stockchef-back-production.up.railway.app/api',
  appVersion: '1.0.0',
  appName: 'StockChef'
};