<template>
  <view class="container">
    <text class="section-title">分身管理</text>

    <view v-if="avatars.length === 0" class="empty-state">
      <text class="empty-icon">👤</text>
      <text class="empty-text">暂无分身，去首页创建一个吧</text>
    </view>

    <view v-for="avatar in avatars" :key="avatar.id" class="card avatar-card">
      <view class="avatar-header">
        <view class="avatar-circle">
          <text>{{ avatar.name.charAt(0) }}</text>
        </view>
        <view class="avatar-info">
          <text class="avatar-name">{{ avatar.name }}</text>
          <text class="avatar-mode">
            {{ avatar.mode === 'girlfriend' ? 'AI女友模式' : 'AI老人模式' }}
          </text>
        </view>
        <text class="status-dot" :class="'dot-' + avatar.status" />
      </view>
      <view class="avatar-actions">
        <text class="action-btn" @click="goChat(avatar)">对话</text>
        <text class="action-btn" @click="goStyle(avatar)">微调</text>
        <text class="action-btn" @click="retrain(avatar)">重训</text>
        <text class="action-btn danger-text" @click="deleteAvatar(avatar)">删除</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getAvatars, deleteAvatar, retrainAvatar } from '../../api/avatar';

export default {
  data() {
    return { avatars: [] };
  },
  onShow() {
    this.loadAvatars();
  },
  methods: {
    async loadAvatars() {
      try {
        this.avatars = await getAvatars();
      } catch (e) {
        console.error(e);
      }
    },
    goChat(avatar) {
      uni.navigateTo({
        url: `/pages/chat-room/chat-room?avatarId=${avatar.id}&name=${avatar.name}`,
      });
    },
    goStyle(avatar) {
      uni.navigateTo({
        url: `/pages/style-tuning/style-tuning?avatarId=${avatar.id}&name=${avatar.name}`,
      });
    },
    async retrain(avatar) {
      uni.showModal({
        title: '重新训练',
        content: `确定要重新训练「${avatar.name}」吗？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await retrainAvatar(avatar.id);
              uni.showToast({ title: '已开始重新训练', icon: 'success' });
              this.loadAvatars();
            } catch (e) {
              uni.showToast({ title: '操作失败', icon: 'none' });
            }
          }
        },
      });
    },
    async deleteAvatar(avatar) {
      uni.showModal({
        title: '删除分身',
        content: `确定删除「${avatar.name}」？所有聊天记录将被清除，不可恢复！`,
        confirmColor: '#ff4444',
        success: async (res) => {
          if (res.confirm) {
            try {
              await deleteAvatar(avatar.id);
              uni.showToast({ title: '已删除', icon: 'success' });
              this.loadAvatars();
            } catch (e) {
              uni.showToast({ title: '删除失败', icon: 'none' });
            }
          }
        },
      });
    },
  },
};
</script>

<style scoped>
.empty-state { text-align: center; padding: 100rpx 0; }
.empty-icon { display: block; font-size: 80rpx; margin-bottom: 20rpx; }
.empty-text { display: block; color: #888; }
.avatar-card { margin-bottom: 20rpx; }
.avatar-header { display: flex; align-items: center; margin-bottom: 20rpx; }
.avatar-circle {
  width: 80rpx; height: 80rpx; border-radius: 50%;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx; color: #1a1a2e; font-weight: bold;
  margin-right: 20rpx;
}
.avatar-info { flex: 1; }
.avatar-name { display: block; font-size: 30rpx; color: #e0e0e0; font-weight: bold; }
.avatar-mode { display: block; font-size: 24rpx; color: #999; margin-top: 4rpx; }
.status-dot {
  width: 16rpx; height: 16rpx; border-radius: 50%;
}
.dot-ready { background: #4ecdc4; }
.dot-training { background: #f0d9b5; }
.dot-failed { background: #ff6b6b; }
.dot-pending { background: #666; }
.avatar-actions { display: flex; gap: 20rpx; }
.action-btn { color: #d4a574; font-size: 26rpx; padding: 8rpx 20rpx; }
.danger-text { color: #ff6b6b; }
</style>
