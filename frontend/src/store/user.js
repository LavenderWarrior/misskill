import { defineStore } from 'pinia';
import { getProfile } from '../api/user';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync('token') || '',
    userInfo: null,
    isNewUser: false,
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    isMember: (state) =>
      state.userInfo?.membership?.isActive || false,
  },
  actions: {
    setToken(token) {
      this.token = token;
      uni.setStorageSync('token', token);
    },
    setNewUser(val) {
      this.isNewUser = val;
    },
    async fetchProfile() {
      try {
        this.userInfo = await getProfile();
      } catch (e) {
        console.error('获取用户信息失败', e);
      }
    },
    logout() {
      this.token = '';
      this.userInfo = null;
      uni.removeStorageSync('token');
      uni.reLaunch({ url: '/pages/login/login' });
    },
  },
});
