import axios from 'axios';

const client = axios.create({ baseURL: '/api' });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getErrorData(err) {
  return err.response?.data || { message: 'Something went wrong' };
}

export const register = (payload) => client.post('/auth/register', payload);
export const login = (payload) => client.post('/auth/login', payload);
export const getMe = () => client.get('/auth/me');

export const updateProfile = (payload) => client.put('/users/profile', payload);

export const getDrives = () => client.get('/drives');
export const createDrive = (payload) => client.post('/drives', payload);
export const updateDrive = (id, payload) => client.put(`/drives/${id}`, payload);
export const deleteDrive = (id) => client.delete(`/drives/${id}`);
export const applyToDrive = (id) => client.post(`/drives/${id}/apply`);
export const getApplicants = (id) => client.get(`/drives/${id}/applicants`);

export const getMyApplications = () => client.get('/applications/me');
export const updateApplicationStatus = (id, status) =>
  client.patch(`/applications/${id}/status`, { status });

export default client;
