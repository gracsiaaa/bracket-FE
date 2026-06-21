import axios from 'axios';

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000/api/v1'
).replace(/\/$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(
      'bracket_token',
    );

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bracket_token');

      window.dispatchEvent(
        new Event('bracket:unauthorized'),
      );
    }

    return Promise.reject(error);
  },
);

export function getApiError(
  error,
  fallback = 'Terjadi kesalahan saat memproses permintaan.',
) {
  const data = error.response?.data;

  if (data?.errors) {
    return Object.values(data.errors)
      .flat()
      .join(' ');
  }

  return data?.message || fallback;
}

export default api;