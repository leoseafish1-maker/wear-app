const config = {
  development: {
    apiUrl: 'http://localhost:8000',
    debug: true
  },
  production: {
    apiUrl: process.env.REACT_APP_API_URL || 'https://wear-backend.onrender.com',
    debug: false
  }
};

export const getApiUrl = () => {
  const env = process.env.NODE_ENV || 'development';
  return config[env].apiUrl;
};

export const isDebug = () => {
  const env = process.env.NODE_ENV || 'development';
  return config[env].debug;
};

export default config;