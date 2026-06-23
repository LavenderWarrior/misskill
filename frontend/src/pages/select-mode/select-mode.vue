<template>
  <view class="container">
    <text class="section-title">选择分身模式</text>

    <view class="mode-cards">
      <view
        class="mode-card"
        :class="{ active: selectedMode === 'girlfriend' }"
        @click="selectedMode = 'girlfriend'"
      >
        <view class="mode-border">
          <text class="mode-emoji">👩‍❤️‍👨</text>
          <text class="mode-name">AI 女友模式</text>
          <text class="mode-desc">读懂她所有口是心非，复刻专属温柔与小情绪</text>
        </view>
      </view>

      <view
        class="mode-card"
        :class="{ active: selectedMode === 'elder' }"
        @click="selectedMode = 'elder'"
      >
        <view class="mode-border">
          <text class="mode-emoji">👴👵</text>
          <text class="mode-name">AI 老人模式</text>
          <text class="mode-desc">还原长辈唠叨与牵挂，留住亲人熟悉的口吻</text>
        </view>
      </view>
    </view>

    <view class="name-input-area">
      <text class="input-label">为TA取一个专属昵称</text>
      <input
        v-model="avatarName"
        class="input-field"
        placeholder="例如：小玥、奶奶、老爸"
        placeholder-style="color: #666;"
        maxlength="20"
      />
    </view>

    <button
      class="btn-gold"
      :disabled="!selectedMode || !avatarName.trim()"
      @click="goNext"
    >
      下一步：上传聊天记录
    </button>
  </view>
</template>

<script>
export default {
  data() {
    return {
      selectedMode: '',
      avatarName: '',
    };
  },
  methods: {
    goNext() {
      if (!this.selectedMode) {
        return uni.showToast({ title: '请选择分身模式', icon: 'none' });
      }
      if (!this.avatarName.trim()) {
        return uni.showToast({ title: '请输入分身昵称', icon: 'none' });
      }
      uni.setStorageSync('createAvatarMode', this.selectedMode);
      uni.setStorageSync('createAvatarName', this.avatarName.trim());
      uni.navigateTo({ url: '/pages/upload-chat/upload-chat' });
    },
  },
};
</script>

<style scoped>
.mode-cards { display: flex; gap: 20rpx; margin: 40rpx 0; }
.mode-card {
  flex: 1; border-radius: 20rpx; padding: 4rpx;
  background: transparent;
  border: 2rpx solid rgba(212,165,116,0.2);
  transition: all 0.3s;
}
.mode-card.active {
  border-color: #d4a574;
  box-shadow: 0 0 30rpx rgba(212,165,116,0.3);
}
.mode-border {
  background: #25253e; border-radius: 18rpx;
  padding: 40rpx 20rpx; text-align: center;
}
.mode-emoji { display: block; font-size: 60rpx; margin-bottom: 20rpx; }
.mode-name {
  display: block; font-size: 30rpx; font-weight: bold;
  color: #f0d9b5; margin-bottom: 16rpx;
}
.mode-desc { display: block; font-size: 24rpx; color: #999; line-height: 1.5; }
.name-input-area { margin: 40rpx 0; }
.input-label { display: block; color: #ccc; font-size: 28rpx; margin-bottom: 16rpx; }
</style>
