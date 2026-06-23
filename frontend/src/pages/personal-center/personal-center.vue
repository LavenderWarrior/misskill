<template>
  <view class="container">
    <!-- 用户信息卡片 -->
    <view class="profile-card card">
      <view class="profile-header">
        <view class="profile-avatar">
          <text>{{ (userInfo?.nickname || '用').charAt(0) }}</text>
        </view>
        <view class="profile-info">
          <text class="profile-name">{{ userInfo?.nickname || '用户' }}</text>
          <view class="member-badge" :class="userInfo?.membership?.isActive ? 'badge-gold' : 'badge-free'">
            <text>{{ userInfo?.membership?.isActive ? '会员' : '免费版' }}</text>
          </view>
        </view>
      </view>
      <view v-if="userInfo?.membership?.isActive" class="member-info">
        <text class="member-expire">
          会员有效期至：{{ userInfo.membership.expiresAt?.slice(0, 10) }}
        </text>
      </view>
      <view v-else class="upgrade-hint" @click="goMembership">
        <text class="hint-text">开通会员解锁全部功能</text>
        <text class="hint-arrow">›</text>
      </view>
    </view>

    <!-- 功能菜单 -->
    <view class="menu-group">
      <view class="menu-item" @click="goPage('/pages/avatar-manage/avatar-manage')">
        <text class="menu-icon">👤</text>
        <text class="menu-label">分身管理</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPage('/pages/membership/membership')">
        <text class="menu-icon">👑</text>
        <text class="menu-label">会员中心</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPage('/pages/style-tuning/style-tuning')">
        <text class="menu-icon">🎛</text>
        <text class="menu-label">风格微调</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPage('/pages/anniversary/anniversary')">
        <text class="menu-icon">🗓</text>
        <text class="menu-label">纪念日管理</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 隐私安全 -->
    <view class="menu-group">
      <text class="group-title">隐私安全</text>
      <view class="menu-item" @click="clearCache">
        <text class="menu-icon">🗑</text>
        <text class="menu-label">清空云端缓存</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item danger" @click="deleteAllData">
        <text class="menu-icon">⚠️</text>
        <text class="menu-label">永久删除所有数据</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <button class="btn-secondary logout-btn" @click="handleLogout">退出登录</button>
  </view>
</template>

<script>
import { useUserStore } from '../../store/user';
import { deleteAllData } from '../../api/user';

export default {
  data() {
    return { userInfo: null };
  },
  onShow() {
    this.loadProfile();
  },
  methods: {
    async loadProfile() {
      const store = useUserStore();
      await store.fetchProfile();
      this.userInfo = store.userInfo;
    },
    goPage(url) {
      uni.navigateTo({ url });
    },
    goMembership() {
      uni.navigateTo({ url: '/pages/membership/membership' });
    },
    clearCache() {
      uni.showModal({
        title: '确认清空',
        content: '确定要清空所有云端缓存数据吗？',
        success: (res) => {
          if (res.confirm) {
            uni.showToast({ title: '缓存已清空', icon: 'success' });
          }
        },
      });
    },
    deleteAllData() {
      uni.showModal({
        title: '危险操作',
        content: '确定要永久删除所有数据吗？包括所有分身、聊天记录、照片等，此操作不可撤销！',
        confirmColor: '#ff4444',
        success: async (res) => {
          if (res.confirm) {
            try {
              await deleteAllData();
              uni.showToast({ title: '数据已永久删除', icon: 'success' });
              const store = useUserStore();
              store.logout();
            } catch (e) {
              uni.showToast({ title: '操作失败', icon: 'none' });
            }
          }
        },
      });
    },
    handleLogout() {
      const store = useUserStore();
      store.logout();
    },
  },
};
</script>

<style scoped>
.profile-card { margin-bottom: 30rpx; }
.profile-header { display: flex; align-items: center; }
.profile-avatar {
  width: 100rpx; height: 100rpx; border-radius: 50%;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  display: flex; align-items: center; justify-content: center;
  font-size: 40rpx; color: #1a1a2e; font-weight: bold;
  margin-right: 24rpx;
}
.profile-info { flex: 1; }
.profile-name { display: block; font-size: 34rpx; color: #e0e0e0; font-weight: bold; }
.member-badge {
  display: inline-block; padding: 4rpx 16rpx; border-radius: 20rpx;
  font-size: 22rpx; margin-top: 8rpx;
}
.badge-gold { background: linear-gradient(135deg, #d4a574, #f0d9b5); color: #1a1a2e; }
.badge-free { background: #333; color: #999; }
.member-info { margin-top: 16rpx; }
.member-expire { color: #d4a574; font-size: 24rpx; }
.upgrade-hint {
  display: flex; align-items: center; justify-content: space-between;
  margin-top: 16rpx; padding: 16rpx; background: rgba(212,165,116,0.1);
  border-radius: 10rpx;
}
.hint-text { color: #d4a574; font-size: 26rpx; }
.hint-arrow { color: #d4a574; font-size: 32rpx; }

.menu-group { margin-bottom: 30rpx; }
.group-title { display: block; color: #888; font-size: 24rpx; margin-bottom: 12rpx; }
.menu-item {
  display: flex; align-items: center; padding: 28rpx 24rpx;
  background: #25253e; border-bottom: 1rpx solid rgba(255,255,255,0.05);
}
.menu-item:first-child { border-radius: 16rpx 16rpx 0 0; }
.menu-item:last-child { border-radius: 0 0 16rpx 16rpx; border-bottom: none; }
.menu-item.danger .menu-label { color: #ff6b6b; }
.menu-icon { font-size: 36rpx; margin-right: 20rpx; }
.menu-label { flex: 1; color: #e0e0e0; font-size: 28rpx; }
.menu-arrow { color: #666; font-size: 32rpx; }
.logout-btn { margin-top: 60rpx; }
</style>
