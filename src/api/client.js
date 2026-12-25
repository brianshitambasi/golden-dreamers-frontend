import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const client = axios.create({ baseURL: API_URL });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('gd_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const api = {
  me: () => client.get('/api/auth/me'),
  login: (d) => client.post('/api/auth/login', d),
  register: (d) => client.post('/api/auth/register', d),

  getCourses: () => client.get('/api/courses'),
  getCourse: (slug) => client.get(`/api/courses/${slug}`),
  getPublicSettings: () => client.get('/api/public/settings'),
  getPublicTestimonials: () => client.get('/api/public/testimonials'),
  getRecentPayments: () => client.get('/api/public/recent-payments'),

  createOrder: (d) => client.post('/api/orders', d),
  initiateStk: (orderId) => client.post('/api/payments/mpesa/stkpush', { orderId }),
  orderStatus: (ref) => client.get(`/api/orders/ref/${ref}/status`),

  myCourses: () => client.get('/api/member/courses'),
  myCourse: (id) => client.get(`/api/member/courses/${id}`),
  completeLesson: (cid, lid) => client.post(`/api/member/courses/${cid}/lessons/${lid}/complete`),
  myOrders: () => client.get('/api/member/orders'),
  myAnnouncements: () => client.get('/api/member/announcements'),
  updateProfile: (d) => client.put('/api/member/profile', d),
  changePassword: (d) => client.put('/api/member/password', d),

  adminStats: () => client.get('/api/admin/stats'),
  adminStudents: (params) => client.get('/api/admin/students', { params }),
  adminOrders: (params) => client.get('/api/admin/orders', { params }),
  adminPayments: (params) => client.get('/api/admin/payments', { params }),

  createCourse: (d) => client.post('/api/admin/courses', d),
  updateCourse: (id, d) => client.put(`/api/admin/courses/${id}`, d),
  deleteCourse: (id) => client.delete(`/api/admin/courses/${id}`),
  publishCourse: (id, isPublished) => client.patch(`/api/admin/courses/${id}/publish`, { isPublished }),
  addModule: (cid, d) => client.post(`/api/admin/courses/${cid}/modules`, d),
  updateModule: (cid, mid, d) => client.put(`/api/admin/courses/${cid}/modules/${mid}`, d),
  deleteModule: (cid, mid) => client.delete(`/api/admin/courses/${cid}/modules/${mid}`),
  addLesson: (cid, mid, d) => client.post(`/api/admin/courses/${cid}/modules/${mid}/lessons`, d),
  updateLesson: (cid, mid, lid, d) => client.put(`/api/admin/courses/${cid}/modules/${mid}/lessons/${lid}`, d),
  deleteLesson: (cid, mid, lid) => client.delete(`/api/admin/courses/${cid}/modules/${mid}/lessons/${lid}`),

  adminTestimonials: () => client.get('/api/admin/testimonials'),
  createTestimonial: (d) => client.post('/api/admin/testimonials', d),
  updateTestimonial: (id, d) => client.put(`/api/admin/testimonials/${id}`, d),
  deleteTestimonial: (id) => client.delete(`/api/admin/testimonials/${id}`),

  adminAnnouncements: () => client.get('/api/admin/announcements'),
  createAnnouncement: (d) => client.post('/api/admin/announcements', d),
  deleteAnnouncement: (id) => client.delete(`/api/admin/announcements/${id}`),

  adminSettings: () => client.get('/api/admin/settings'),
  updateSettings: (d) => client.put('/api/admin/settings', d),

  uploadVideo: (file) => { const fd = new FormData(); fd.append('file', file); return client.post('/api/admin/upload/video', fd); },
  uploadPdf: (file) => { const fd = new FormData(); fd.append('file', file); return client.post('/api/admin/upload/pdf', fd); },
  uploadImage: (file) => { const fd = new FormData(); fd.append('file', file); return client.post('/api/admin/upload/image', fd); },
};

export function mediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const token = localStorage.getItem('gd_token');
  return `${API_URL}${path}${token ? '?token=' + token : ''}`;
}

export default client;
