import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token'); localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
  register: (data: object) => api.post('/auth/register', data)
};

export const studentsAPI = {
  getAll: (params?: object) => api.get('/students', { params }),
  getById: (id: string) => api.get(`/students/${id}`),
  getGroups: () => api.get('/students/groups'),
  create: (data: object) => api.post('/students', data),
  update: (id: string, data: object) => api.put(`/students/${id}`, data),
  delete: (id: string) => api.delete(`/students/${id}`)
};

export const gradesAPI = {
  getAll: (params?: object) => api.get('/grades', { params }),
  getSubjects: () => api.get('/grades/subjects'),
  create: (data: object) => api.post('/grades', data),
  update: (id: string, data: object) => api.put(`/grades/${id}`, data),
  delete: (id: string) => api.delete(`/grades/${id}`)
};

export const attendanceAPI = {
  getAll: (params?: object) => api.get('/attendance', { params }),
  mark: (data: object) => api.post('/attendance', data),
  bulkMark: (records: object[]) => api.post('/attendance/bulk', { records })
};

export const analyticsAPI = {
  getKPIs: () => api.get('/analytics/kpis'),
  getSystem: () => api.get('/analytics/system'),
  getForecast: () => api.get('/analytics/forecast'),
  getStudentAnalytics: (id: string) => api.get(`/analytics/student/${id}`),
  getStudentForecast: (id: string) => api.get(`/analytics/forecast/${id}`)
};

export const lessonsAPI = {
  getAll: (params?: object) => api.get('/lessons', { params }),
  getWeek: (date?: string) => api.get('/lessons/week', { params: date ? { date } : {} }),
  create: (data: object) => api.post('/lessons', data),
  update: (id: string, data: object) => api.put(`/lessons/${id}`, data),
  delete: (id: string) => api.delete(`/lessons/${id}`),
  autoSchedule: () => api.post('/lessons/auto-schedule'),
  scheduleSingle: (data: object) => api.post('/lessons/schedule-single', data)
};

export const riskAPI = {
  getRiskStudents: (params?: object) => api.get('/risk', { params }),
  getAll: () => api.get('/risk/all'),
  getSummary: () => api.get('/risk/summary'),
  refreshStatuses: () => api.post('/risk/refresh'),
  resolve: (studentId: string) => api.patch(`/risk/${studentId}/resolve`)
};

export const reportAPI = { getData: () => api.get('/report') };

export const notificationsAPI = {
  getAll: (params?: object) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/mark-all-read'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
  clearAll: () => api.delete('/notifications/clear-all'),
  create: (data: object) => api.post('/notifications', data)
};

export const messagesAPI = {
  getAll: (params?: object) => api.get('/messages', { params }),
  getInbox: () => api.get('/messages/inbox'),
  getByStudent: (studentId: string) => api.get(`/messages/student/${studentId}`),
  send: (data: object) => api.post('/messages', data),
  bulkSend: (data: object) => api.post('/messages/bulk', data),
  markRead: (id: string) => api.patch(`/messages/${id}/read`),
  delete: (id: string) => api.delete(`/messages/${id}`)
};

export const chatAPI = {
  send: (message: string, history: { role: string; content: string }[] = []) =>
    api.post('/chat', { message, history })
};

export default api;
