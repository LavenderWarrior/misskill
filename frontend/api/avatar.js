import { get, post, put, del } from '../utils/request';

export const createAvatar = (data) => post('/avatar', data);
export const getAvatars = () => get('/avatar');
export const getAvatar = (id) => get(`/avatar/${id}`);
export const updateStyle = (id, data) => put(`/avatar/${id}/style`, data);
export const retrainAvatar = (id) => post(`/avatar/${id}/retrain`);
export const deleteAvatar = (id) => del(`/avatar/${id}`);
