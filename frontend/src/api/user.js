import { get, post, del } from '../utils/request';

export const getProfile = () => get('/user/profile');
export const createOrder = (planType) => post('/user/order', { planType });
export const confirmPayment = (orderNo, transactionId) =>
  post('/user/payment/confirm', { orderNo, transactionId });
export const getOrders = () => get('/user/orders');
export const deleteAllData = () => del('/user/data');
