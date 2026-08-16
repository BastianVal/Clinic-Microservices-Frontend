import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
});

let isRedirectingToLogin = false;

const clearStoredSession = () => {
  localStorage.removeItem('jwt_token');
  localStorage.removeItem('user_role');
  localStorage.removeItem('profile_id');
};

// El Interceptor: Inyecta el JWT automáticamente antes de cada petición
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jwt_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredSession();

      if (window.location.pathname !== '/login' && !isRedirectingToLogin) {
        isRedirectingToLogin = true;
        window.location.replace('/login');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
