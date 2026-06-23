<template>
  <view class="container home-page">
    <view class="header">
      <text class="title">回忆杀</text>
      <text class="subtitle">留存回忆，温暖陪伴</text>
    </view>

    <!-- 超大相机主按钮 -->
    <view class="camera-area">
      <view class="camera-btn" @click="handleCamera">
        <text class="camera-icon">📷</text>
        <text class="camera-text">创建分身</text>
      </view>
      <text class="camera-hint">上传照片，开始复刻你的专属AI分身</text>
    </view>

    <!-- 已有分身列表 -->
    <view v-if="avatars.length" class="avatar-list">
      <text class="section-title">我的分身</text>
      <view
        v-for="avatar in avatars"
        :key="avatar.id"
        class="avatar-card"
        @click="goChat(avatar)"
      >
        <image
          v-if="avatar.photos && avatar.photos.length"
          class="avatar-photo"
          :src="avatar.photos[0]"
          mode="aspectFill"
        />
        <view v-else class="avatar-photo-placeholder">
          <text>{{ avatar.name.charAt(0) }}</text>
        </view>
        <view class="avatar-info">
          <text class="avatar-name">{{ avatar.name }}</text>
          <text class="avatar-mode">
            {{ avatar.mode === 'girlfriend' ? 'AI女友' : 'AI老人' }}
          </text>
          <text
            class="avatar-status"
            :class="'status-' + avatar.status"
          >
            {{ statusText(avatar.status) }}
          </text>
        </view>
        <text class="arrow">›</text>
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="feature-grid">
      <text class="section-title">更多功能</text>
      <view class="grid">
        <view class="grid-item" @click="goPage('/pages/memory-diary/memory-diary')">
          <text class="grid-icon">📖</text>
          <text class="grid-label">回忆日记</text>
        </view>
        <view class="grid-item" @click="goPage('/pages/album/album')">
          <text class="grid-icon">🖼</text>
          <text class="grid-label">电子相册</text>
        </view>
        <view class="grid-item" @click="goPage('/pages/letters/letters')">
          <text class="grid-icon">💌</text>
          <text class="grid-label">时空信件</text>
        </view>
        <view class="grid-item" @click="goPage('/pages/photo-repair/photo-repair')">
          <text class="grid-icon">🔧</text>
          <text class="grid-label">照片修复</text>
        </view>
        <view class="grid-item" @click="goPage('/pages/anniversary/anniversary')">
          <text class="grid-icon">🗓</text>
          <text class="grid-label">纪念日</text>
        </view>
        <view class="grid-item" @click="goPage('/pages/sleep-mode/sleep-mode')">
          <text class="grid-icon">🌙</text>
          <text class="grid-label">睡前陪伴</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getAvatars } from '../../api/avatar';

export default {
  data() {
    return {
      avatars: [],
    };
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
    handleCamera() {
      uni.navigateTo({ url: '/pages/upload-photo/upload-photo' });
    },
    goChat(avatar) {
      if (avatar.status === 'ready') {
        uni.navigateTo({
          url: `/pages/chat-room/chat-room?avatarId=${avatar.id}&name=${avatar.name}`,
        });
      } else {
        uni.showToast({ title: '分身正在训练中...', icon: 'none' });
      }
    },
    goPage(url) {
      uni.navigateTo({ url });
    },
    statusText(status) {
      const map = {
        pending: '等待训练',
        training: '训练中...',
        ready: '可对话',
        failed: '训练失败',
      };
      return map[status] || status;
    },
  },
};
</script>

<style scoped>
.home-page { padding-bottom: 120rpx; }
.header { text-align: center; padding: 40rpx 0; }
.title { display: block; font-size: 48rpx; font-weight: bold; color: #f0d9b5; }
.subtitle { display: block; font-size: 26rpx; color: #888; margin-top: 10rpx; }

.camera-area { text-align: center; margin: 60rpx 0; }
.camera-btn {
  width: 260rpx; height: 260rpx; border-radius: 50%;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  margin: 0 auto;
  box-shadow: 0 8rpx 40rpx rgba(212,165,116,0.4);
}
.camera-btn:active { transform: scale(0.95); }
.camera-icon { font-size: 70rpx; }
.camera-text { font-size: 26rpx; color: #1a1a2e; font-weight: bold; margin-top: 10rpx; }
.camera-hint { color: #666; font-size: 24rpx; margin-top: 20rpx; display: block; }

.avatar-list { margin-top: 40rpx; }
.avatar-card {
  display: flex; align-items: center;
  background: #25253e; border-radius: 16rpx;
  padding: 24rpx; margin-bottom: 16rpx;
  border: 1rpx solid rgba(212,165,116,0.15);
}
.avatar-photo {
  width: 90rpx; height: 90rpx; border-radius: 50%;
  margin-right: 24rpx;
}
.avatar-photo-placeholder {
  width: 90rpx; height: 90rpx; border-radius: 50%;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  display: flex; align-items: center; justify-content: center;
  margin-right: 24rpx; font-size: 36rpx; color: #1a1a2e; font-weight: bold;
}
.avatar-info { flex: 1; }
.avatar-name { display: block; font-size: 30rpx; color: #e0e0e0; font-weight: bold; }
.avatar-mode { display: block; font-size: 24rpx; color: #999; margin-top: 6rpx; }
.avatar-status { display: block; font-size: 22rpx; margin-top: 6rpx; }
.status-ready { color: #4ecdc4; }
.status-training { color: #f0d9b5; }
.status-failed { color: #ff6b6b; }
.status-pending { color: #999; }
.arrow { font-size: 40rpx; color: #666; }

.feature-grid { margin-top: 40rpx; }
.grid { display: flex; flex-wrap: wrap; gap: 20rpx; }
.grid-item {
  width: calc(33.33% - 14rpx); text-align: center;
  background: #25253e; border-radius: 16rpx; padding: 30rpx 0;
  border: 1rpx solid rgba(212,165,116,0.1);
}
.grid-item:active { background: #2d2d4a; }
.grid-icon { display: block; font-size: 50rpx; margin-bottom: 10rpx; }
.grid-label { display: block; font-size: 24rpx; color: #ccc; }
</style>
