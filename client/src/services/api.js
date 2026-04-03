import axios from 'axios';

// Use environment variable for production, proxy for local dev
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const API = axios.create({ baseURL });

// Attach token to every request
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginAPI = (data) => API.post('/auth/login', data);
export const getMeAPI = () => API.get('/auth/me');
export const registerAPI = (data) => API.post('/auth/register', data);

// Products
export const getProductsAPI = (params) => API.get('/products', { params });
export const getProductAPI = (id) => API.get(`/products/${id}`);
export const getCategoriesAPI = () => API.get('/products/categories');
export const createProductAPI = (data) => API.post('/products', data);
export const updateProductAPI = (id, data) => API.put(`/products/${id}`, data);
export const deleteProductAPI = (id) => API.delete(`/products/${id}`);

// Bills
export const createBillAPI = (data) => API.post('/bills', data);
export const getBillsAPI = (params) => API.get('/bills', { params });
export const getBillAPI = (id) => API.get(`/bills/${id}`);
export const updatePaymentAPI = (id, data) => API.patch(`/bills/${id}/payment`, data);
export const getDailyReportAPI = (params) => API.get('/bills/report/daily', { params });
export const exportBillsCSVAPI = (params) => API.get('/bills/export/csv', { params, responseType: 'blob' });
export const getQRCodeAPI = (id) => API.get(`/bills/${id}/qr`);

export default API;
