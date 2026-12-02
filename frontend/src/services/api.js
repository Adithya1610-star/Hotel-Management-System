import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});


export const hotelAPI = {
  getAll: (search = '') => API.get(`/hotels${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  getById: (id) => API.get(`/hotels/${id}`),
  create: (formData) => API.post('/hotels', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, formData) => API.put(`/hotels/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => API.delete(`/hotels/${id}`),
};


export const roomAPI = {
  getAll: (hotelId = '', status = '') => {
    const params = new URLSearchParams();
    if (hotelId) params.append('hotel_id', hotelId);
    if (status) params.append('status', status);
    const queryString = params.toString();
    return API.get(`/rooms${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => API.get(`/rooms/${id}`),
  create: (data) => API.post('/rooms', data),
  update: (id, data) => API.put(`/rooms/${id}`, data),
  delete: (id) => API.delete(`/rooms/${id}`),
};

export const bookingAPI = {
  getAll: (hotelId = '', status = '') => {
    const params = new URLSearchParams();
    if (hotelId) params.append('hotel_id', hotelId);
    if (status) params.append('status', status);
    const queryString = params.toString();
    return API.get(`/bookings${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => API.get(`/bookings/${id}`),
  create: (data) => API.post('/bookings', data),
  updateStatus: (id, status) => API.patch(`/bookings/${id}/status`, { status }),
  delete: (id) => API.delete(`/bookings/${id}`),
};

export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats'),
};

export default API;
