import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('quizify_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('quizify_token')) {
      const path = window.location.pathname;
      if (!path.startsWith('/login') && !path.startsWith('/register')) {
        localStorage.removeItem('quizify_token');
        localStorage.removeItem('quizify_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const courseAPI = {
  list: (params) => api.get('/courses', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  enroll: (id, action = 'enroll') => api.post(`/courses/${id}/enroll`, { action }),
  toggleLesson: (courseId, chapterId) => api.post(`/courses/${courseId}/chapters/${chapterId}/toggle`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  remove: (id) => api.delete(`/courses/${id}`),
  addTopic: (courseId, data) => api.post(`/courses/${courseId}/topics`, data),
  updateTopic: (courseId, topicId, data) => api.put(`/courses/${courseId}/topics/${topicId}`, data),
  deleteTopic: (courseId, topicId) => api.delete(`/courses/${courseId}/topics/${topicId}`),
};

export const quizAPI = {
  list: (params) => api.get('/quizzes', { params }),
  getById: (id, params) => api.get(`/quizzes/${id}`, { params }),
  create: (data) => api.post('/quizzes', data),
  update: (id, data) => api.put(`/quizzes/${id}`, data),
  toggleAvailability: (id, isPublished) => api.patch(`/quizzes/${id}/availability`, { isPublished }),
  remove: (id) => api.delete(`/quizzes/${id}`),
  hostAnalytics: () => api.get('/quizzes/host/analytics'),
};

export const attemptAPI = {
  submit: (data) => api.post('/attempts/submit', data),
  myAttempts: () => api.get('/attempts/my'),
  getById: (id) => api.get(`/attempts/${id}`),
  byQuiz: (quizId) => api.get(`/attempts/quiz/${quizId}`),
};

export const leaderboardAPI = {
  get: (params) => api.get('/leaderboard', { params }),
};

export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  quizzes: () => api.get('/admin/quizzes'),
  results: () => api.get('/admin/results'),
};

export const liveAPI = {
  create: (data) => api.post('/live/create', data),
  mySessions: () => api.get('/live/my'),
  getByPin: (pin) => api.get(`/live/${pin}`),
};

export default api;
