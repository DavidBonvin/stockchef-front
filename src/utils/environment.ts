// Configuration de l'environnement pour l'application
interface Environment {
  production: boolean;
  apiUrl: string;
  appVersion: string;
  appName: string;
}

export const environment: Environment = {
  production: false,
  apiUrl: 'http://localhost:8090/api',
  appVersion: '1.0.0',
  appName: 'StockChef'
};

// Pour la production
export const productionEnvironment: Environment = {
  production: true,
  apiUrl: 'https://your-production-api.com/api',
  appVersion: '1.0.0',
  appName: 'StockChef'
};