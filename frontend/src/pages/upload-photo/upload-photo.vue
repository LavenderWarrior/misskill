<template>
  <view class="container">
    <text class="section-title">上传人物照片</text>
    <text class="tip">选择1~8张目标人物的清晰照片（前任/亲人/长辈）</text>

    <view class="photo-grid">
      <view
        v-for="(photo, idx) in photos"
        :key="idx"
        class="photo-item"
      >
        <image :src="photo" mode="aspectFill" class="photo-img" />
        <view class="photo-del" @click="removePhoto(idx)">×</view>
      </view>
      <view v-if="photos.length < maxPhotos" class="photo-add" @click="choosePhoto">
        <text class="add-icon">+</text>
        <text class="add-text">添加照片</text>
      </view>
    </view>

    <text class="count-text">已选 {{ photos.length }}/{{ maxPhotos }} 张</text>

    <button
      class="btn-gold next-btn"
      :disabled="photos.length === 0"
      @click="goNext"
    >
      下一步：选择分身模式
    </button>
  </view>
</template>

<script>
import { useUserStore } from '../../store/user';

export default {
  data() {
    return {
      photos: [],
      photoFiles: [],
    };
  },
  computed: {
    maxPhotos() {
      const store = useUserStore();
      return store.isMember ? 8 : 1;
    },
  },
  methods: {
    choosePhoto() {
      const remaining = this.maxPhotos - this.photos.length;
      uni.chooseImage({
        count: remaining,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          this.photos.push(...res.tempFilePaths);
        },
      });
    },
    removePhoto(idx) {
      this.photos.splice(idx, 1);
    },
    goNext() {
      if (this.photos.length === 0) {
        return uni.showToast({ title: '请至少上传1张照片', icon: 'none' });
      }
      // 存储照片路径到全局，后续页面使用
      uni.setStorageSync('createAvatarPhotos', JSON.stringify(this.photos));
      uni.navigateTo({ url: '/pages/select-mode/select-mode' });
    },
  },
};
</script>

<style scoped>
.tip { color: #999; font-size: 26rpx; margin-bottom: 30rpx; display: block; }
.photo-grid { display: flex; flex-wrap: wrap; gap: 16rpx; margin-bottom: 30rpx; }
.photo-item {
  width: calc(25% - 12rpx); aspect-ratio: 1;
  border-radius: 12rpx; overflow: hidden; position: relative;
}
.photo-img { width: 100%; height: 100%; }
.photo-del {
  position: absolute; top: 4rpx; right: 4rpx;
  width: 40rpx; height: 40rpx; border-radius: 50%;
  background: rgba(0,0,0,0.6); color: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 28rpx;
}
.photo-add {
  width: calc(25% - 12rpx); aspect-ratio: 1;
  border: 2rpx dashed rgba(212,165,116,0.4);
  border-radius: 12rpx; display: flex;
  flex-direction: column; align-items: center; justify-content: center;
}
.add-icon { font-size: 50rpx; color: #d4a574; }
.add-text { font-size: 22rpx; color: #999; }
.count-text { color: #888; font-size: 24rpx; margin-bottom: 40rpx; display: block; }
.next-btn { margin-top: 40rpx; }
</style>
