<template>
  <view class="container">
    <text class="section-title">回忆日记</text>
    <text class="tip">AI自动整理你们的聊天碎片，生成治愈风回忆录</text>

    <view v-if="!diary" class="empty-state">
      <text class="empty-icon">📖</text>
      <text class="empty-text">选择一个分身，生成专属回忆日记</text>
      <view class="avatar-select">
        <view
          v-for="avatar in avatars"
          :key="avatar.id"
          class="avatar-chip"
          :class="{ active: selectedAvatar === avatar.id }"
          @click="selectedAvatar = avatar.id"
        >
          {{ avatar.name }}
        </view>
      </view>
      <button
        class="btn-gold"
        :disabled="!selectedAvatar || generating"
        @click="generate"
      >
        {{ generating ? '正在生成...' : '生成回忆日记' }}
      </button>
    </view>

    <view v-else class="diary-content card">
      <text class="diary-text">{{ diary.content }}</text>
      <view v-if="diary.hasWatermark" class="watermark-notice">
        <text class="notice-text">免费版含水印，开通会员可导出高清无水印版本</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getAvatars } from '../../api/avatar';
import { generateDiary } from '../../api/memory';

export default {
  data() {
    return {
      avatars: [],
      selectedAvatar: '',
      diary: null,
      generating: false,
    };
  },
  onLoad() {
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
    async generate() {
      this.generating = true;
      try {
        this.diary = await generateDiary(this.selectedAvatar);
      } catch (e) {
        uni.showToast({ title: '生成失败', icon: 'none' });
      } finally {
        this.generating = false;
      }
    },
  },
};
</script>

<style scoped>
.tip { color: #999; font-size: 26rpx; margin-bottom: 30rpx; display: block; }
.empty-state { text-align: center; padding: 80rpx 0; }
.empty-icon { display: block; font-size: 80rpx; margin-bottom: 20rpx; }
.empty-text { display: block; color: #888; margin-bottom: 30rpx; }
.avatar-select { display: flex; flex-wrap: wrap; gap: 16rpx; justify-content: center; margin-bottom: 40rpx; }
.avatar-chip {
  padding: 12rpx 30rpx; border-radius: 30rpx;
  background: #25253e; color: #999; font-size: 26rpx;
  border: 1rpx solid rgba(212,165,116,0.2);
}
.avatar-chip.active { background: #d4a574; color: #1a1a2e; }
.diary-text { color: #e0e0e0; font-size: 28rpx; line-height: 2; white-space: pre-wrap; }
.watermark-notice { margin-top: 20rpx; padding: 16rpx; background: rgba(212,165,116,0.1); border-radius: 10rpx; }
.notice-text { color: #d4a574; font-size: 24rpx; }
</style>
