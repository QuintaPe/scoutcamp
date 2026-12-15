// Entorno de desarrollo (`ng serve`): apunta a la API local.
// angular.json lo sustituye por environment.ts en la configuración development.
const API_URL = 'http://localhost:3000';

const environment = {
  production: false,
  api: {
    API_URL,
    API_BASE_URL: `${API_URL}/api/v1`,
    FILES_BASE_URL: `${API_URL}/api/v1/documents/`,
  },
};

export default environment;
