<template>
  <view class="container">
    <text class="section-title">老照片修复 & 上色</text>
    <text class="tip">上传模糊老照片或黑白照片，AI帮你修复上色</text>

    <view class="upload-box" @click="choosePhoto">
      <image v-if="originalPhoto" :src="originalPhoto" class="preview-img" mode="aspectFit" />
      <view v-else class="upload-placeholder">
        <text class="upload-icon">🔧</text>
        <text class="upload-text">选择要修复的照片</text>
      </view>
    </view>

    <button
      v-if="originalPhoto && !repairedPhoto"
      class="btn-gold"
      :disabled="repairing"
      @click="handleRepair"
    >
      {{ repairing ? '正在修复中...' : '开始修复' }}
    </button>

    <view v-if="repairedPhoto" class="result-area">
      <text class="result-title">修复结果</text>
      <image :src="repairedPhoto" class="preview-img" mode="aspectFit" />
      <button class="btn-gold" @click="savePhoto">保存到相册</button>
    </view>
  </view>
</template>

<script>
import { repairPhoto } from '../../api/memory';

export default {
  data() {
    return {
      originalPhoto: '',
      repairedPhoto: '',
      repairing: false,
    };
  },
  methods: {
    choosePhoto() {
      uni.chooseImage({
        count: 1,
        success: (res) => {
          this.originalPhoto = res.tempFilePaths[0];
          this.repairedPhoto = '';
        },
      });
    },
    async handleRepair() {
      this.repairing = true;
      try {
        const res = await repairPhoto(this.originalPhoto);
        this.repairedPhoto = res.repairedUrl;
      } catch (e) {
        uni.showToast({ title: e.message || '修复失败', icon: 'none' });
      } finally {
        this.repairing = false;
      }
    },
    savePhoto() {
      uni.saveImageToPhotosAlbum({
        filePath: this.repairedPhoto,
        success: () => uni.showToast({ title: '已保存到相册', icon: 'success' }),
        fail: () => uni.showToast({ title: '保存失败', icon: 'none' }),
      });
    },
  },
};
</script>

<style scoped>
.tip { color: #999; font-size: 26rpx; margin-bottom: 30rpx; display: block; }
.upload-box {
  border: 2rpx dashed rgba(212,165,116,0.3); border-radius: 16rpx;
  overflow: hidden; margin-bottom: 30rpx; min-height: 400rpx;
  display: flex; align-items: center; justify-content: center;
}
.upload-placeholder { text-align: center; }
.upload-icon { display: block; font-size: 60rpx; margin-bottom: 16rpx; }
.upload-text { display: block; color: #999; }
.preview-img { width: 100%; max-height: 600rpx; }
.result-area { margin-top: 40rpx; }
.result-title { display: block; color: #f0d9b5; font-size: 30rpx; font-weight: bold; margin-bottom: 20rpx; }
</style>
