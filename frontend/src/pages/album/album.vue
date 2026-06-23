<template>
  <view class="container">
    <text class="section-title">电子相册</text>

    <view v-if="albums.length === 0" class="empty-state">
      <text class="empty-icon">🖼</text>
      <text class="empty-text">暂无相册，上传照片后可创建专属纪念相册</text>
    </view>

    <view v-for="album in albums" :key="album.id" class="card album-card">
      <text class="album-title">{{ album.title }}</text>
      <view class="album-photos">
        <image
          v-for="(photo, idx) in album.photos.slice(0, 4)"
          :key="idx"
          :src="photo"
          class="album-thumb"
          mode="aspectFill"
          @click="previewPhoto(album.photos, idx)"
        />
      </view>
      <view class="album-actions">
        <text class="action-btn" @click="shareAlbum(album)">加密分享</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getAlbums, shareAlbum } from '../../api/memory';

export default {
  data() {
    return { albums: [] };
  },
  onLoad() {
    this.loadAlbums();
  },
  methods: {
    async loadAlbums() {
      try {
        this.albums = await getAlbums();
      } catch (e) {
        console.error(e);
      }
    },
    previewPhoto(photos, idx) {
      uni.previewImage({ urls: photos, current: photos[idx] });
    },
    async shareAlbum(album) {
      uni.showModal({
        title: '设置分享密码',
        editable: true,
        placeholderText: '输入4-8位密码',
        success: async (res) => {
          if (res.confirm && res.content) {
            try {
              const result = await shareAlbum(album.id, res.content);
              uni.showModal({
                title: '分享链接已生成',
                content: `分享Token: ${result.shareToken}\n密码: ${res.content}`,
                showCancel: false,
              });
            } catch (e) {
              uni.showToast({ title: '分享失败', icon: 'none' });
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
.album-card { margin-bottom: 24rpx; }
.album-title { display: block; font-size: 30rpx; color: #f0d9b5; font-weight: bold; margin-bottom: 16rpx; }
.album-photos { display: flex; gap: 10rpx; flex-wrap: wrap; }
.album-thumb { width: calc(25% - 8rpx); aspect-ratio: 1; border-radius: 8rpx; }
.album-actions { margin-top: 16rpx; text-align: right; }
.action-btn { color: #d4a574; font-size: 26rpx; }
</style>
