import axios from 'axios';

const api = axios.create({ baseURL: '/' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('qf_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

export const authRegister = (data) => api.post('/auth/register', data);
export const authLogin    = (data) => api.post('/auth/login', data);
export const authMe       = ()     => api.get('/auth/me');

export const generateQuiz = (data) => api.post('/quiz/generate', data);
export const evaluateQuiz = (data) => api.post('/quiz/evaluate', data);

export const getLeaderboard = (params) => api.get('/leaderboard', { params });
export const getAnalytics   = (userId) => api.get(`/analytics/${userId}`);

export default api;
