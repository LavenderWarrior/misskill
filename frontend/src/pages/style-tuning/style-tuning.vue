<template>
  <view class="container">
    <text class="section-title">风格微调面板</text>
    <text class="tip">调节AI分身的性格参数，自定义复刻程度</text>

    <view v-if="avatar" class="tuning-area">
      <text class="avatar-label">当前分身：{{ avatar.name }}</text>

      <view class="slider-group">
        <view class="slider-item">
          <view class="slider-header">
            <text class="slider-label">温柔值</text>
            <text class="slider-value">{{ Math.round(gentleValue * 100) }}%</text>
          </view>
          <slider
            :value="gentleValue * 100"
            :min="0"
            :max="100"
            activeColor="#d4a574"
            backgroundColor="#333"
            block-color="#f0d9b5"
            @change="(e) => (gentleValue = e.detail.value / 100)"
          />
        </view>

        <view class="slider-item">
          <view class="slider-header">
            <text class="slider-label">傲娇值</text>
            <text class="slider-value">{{ Math.round(tsundereValue * 100) }}%</text>
          </view>
          <slider
            :value="tsundereValue * 100"
            :min="0"
            :max="100"
            activeColor="#d4a574"
            backgroundColor="#333"
            block-color="#f0d9b5"
            @change="(e) => (tsundereValue = e.detail.value / 100)"
          />
        </view>

        <view class="slider-item">
          <view class="slider-header">
            <text class="slider-label">唠叨值</text>
            <text class="slider-value">{{ Math.round(nagValue * 100) }}%</text>
          </view>
          <slider
            :value="nagValue * 100"
            :min="0"
            :max="100"
            activeColor="#d4a574"
            backgroundColor="#333"
            block-color="#f0d9b5"
            @change="(e) => (nagValue = e.detail.value / 100)"
          />
        </view>

        <view class="slider-item">
          <view class="slider-header">
            <text class="slider-label">直球程度</text>
            <text class="slider-value">{{ Math.round(directValue * 100) }}%</text>
          </view>
          <slider
            :value="directValue * 100"
            :min="0"
            :max="100"
            activeColor="#d4a574"
            backgroundColor="#333"
            block-color="#f0d9b5"
            @change="(e) => (directValue = e.detail.value / 100)"
          />
        </view>
      </view>

      <button class="btn-gold" @click="saveStyle">保存设置</button>
    </view>
  </view>
</template>

<script>
import { getAvatar, updateStyle, getAvatars } from '../../api/avatar';

export default {
  data() {
    return {
      avatar: null,
      gentleValue: 0.5,
      tsundereValue: 0.5,
      nagValue: 0.5,
      directValue: 0.5,
    };
  },
  async onLoad(options) {
    if (options.avatarId) {
      await this.loadAvatar(options.avatarId);
    } else {
      // 加载第一个分身
      try {
        const avatars = await getAvatars();
        if (avatars.length) await this.loadAvatar(avatars[0].id);
      } catch (e) {
        console.error(e);
      }
    }
  },
  methods: {
    async loadAvatar(id) {
      try {
        this.avatar = await getAvatar(id);
        this.gentleValue = this.avatar.gentleValue || 0.5;
        this.tsundereValue = this.avatar.tsundereValue || 0.5;
        this.nagValue = this.avatar.nagValue || 0.5;
        this.directValue = this.avatar.directValue || 0.5;
      } catch (e) {
        uni.showToast({ title: '加载失败', icon: 'none' });
      }
    },
    async saveStyle() {
      try {
        await updateStyle(this.avatar.id, {
          gentleValue: this.gentleValue,
          tsundereValue: this.tsundereValue,
          nagValue: this.nagValue,
          directValue: this.directValue,
        });
        uni.showToast({ title: '保存成功', icon: 'success' });
      } catch (e) {
        uni.showToast({ title: '保存失败', icon: 'none' });
      }
    },
  },
};
</script>

<style scoped>
.tip { color: #999; font-size: 26rpx; margin-bottom: 30rpx; display: block; }
.avatar-label { display: block; color: #f0d9b5; font-size: 30rpx; margin-bottom: 30rpx; }
.slider-group { margin-bottom: 40rpx; }
.slider-item { margin-bottom: 30rpx; }
.slider-header { display: flex; justify-content: space-between; margin-bottom: 10rpx; }
.slider-label { color: #e0e0e0; font-size: 28rpx; }
.slider-value { color: #d4a574; font-size: 28rpx; }
</style>
