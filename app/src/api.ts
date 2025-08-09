import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:4000/api',
});

export function setAuthToken(token?: string) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
}

api.interceptors.response.use(
  (resp) => resp,
  (err) => {
    const message = err?.response?.data?.error || err.message || 'Request failed';
    return Promise.reject(new Error(message));
  }
);
