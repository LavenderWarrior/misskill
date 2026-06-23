import { post } from '../utils/request';

export const wxLogin = (code) => post('/auth/wx-login', { code });
