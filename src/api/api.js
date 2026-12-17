import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'https://temple-backend-1-3k4w.onrender.com/api',
  timeout: 60000, // Render free servers can take ~1 minute to wake up
});

// attach the login token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// expired or invalid token -> log the user out
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// readable error message from the backend ({ message: "..." })
export const getError = (err) =>
  err.response?.data?.message || err.message || 'Something went wrong';

export default api;
