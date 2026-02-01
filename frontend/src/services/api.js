/**
 * Cliente HTTP para a API do backend
 * Utiliza axios com interceptor para enviar o token JWT nos pedidos autenticados
 */

import axios from 'axios';

// Base URL: em desenvolvimento o Vite faz proxy de /api para o backend
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor: adicionar token JWT a todos os pedidos se existir
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de resposta: em 401 redirecionar para login (com returnUrl e mensagem de sessão expirada)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('docente');
      const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
      const apiMessage = error.response?.data?.error;
      const sessionExpired = apiMessage === 'Token expirado';
      const params = new URLSearchParams();
      if (returnUrl) params.set('redirect', returnUrl);
      if (sessionExpired) params.set('sessionExpired', '1');
      const query = params.toString();
      window.location.href = query ? `/login?${query}` : '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
