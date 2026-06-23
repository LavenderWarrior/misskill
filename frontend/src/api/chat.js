import { get, post } from '../utils/request';

export const sendMessage = (data) => post('/chat/send', data);
export const getHistory = (avatarId, page = 1, limit = 20) =>
  get(`/chat/history/${avatarId}?page=${page}&limit=${limit}`);
