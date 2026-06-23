<template>
  <view class="container">
    <text class="section-title">上传聊天记录素材</text>
    <text class="tip">聊天记录将帮助AI更精准地复刻TA的说话风格（可选）</text>

    <!-- 上传方式选择 -->
    <view class="upload-tabs">
      <view
        class="tab"
        :class="{ active: activeTab === 'file' }"
        @click="activeTab = 'file'"
      >
        文件导入
      </view>
      <view
        class="tab"
        :class="{ active: activeTab === 'text' }"
        @click="activeTab = 'text'"
      >
        手动录入
      </view>
    </view>

    <!-- 文件导入 -->
    <view v-if="activeTab === 'file'" class="upload-area">
      <view class="file-upload-box" @click="chooseFile">
        <text class="upload-icon">📁</text>
        <text class="upload-text">
          {{ selectedFile ? selectedFile.name : '选择聊天备份文件' }}
        </text>
        <text class="upload-hint">支持 WechatExporter 导出文件、短信/IM聊天存档</text>
      </view>
    </view>

    <!-- 手动录入 -->
    <view v-if="activeTab === 'text'" class="text-area">
      <textarea
        v-model="chatText"
        class="input-field textarea"
        placeholder="粘贴聊天对话片段、日常相处文字回忆..."
        placeholder-style="color: #666;"
        :maxlength="maxTextLength"
      />
      <text class="char-count">{{ chatText.length }}/{{ maxTextLength }}</text>
    </view>

    <view class="btn-group">
      <button class="btn-gold" @click="handleSubmit">
        {{ submitting ? '正在创建...' : '开始训练AI分身' }}
      </button>
      <button class="btn-secondary" @click="handleSkip">
        跳过，直接创建
      </button>
    </view>
  </view>
</template>

<script>
import { createAvatar } from '../../api/avatar';
import { useUserStore } from '../../store/user';

export default {
  data() {
    return {
      activeTab: 'text',
      chatText: '',
      selectedFile: null,
      submitting: false,
    };
  },
  computed: {
    maxTextLength() {
      const store = useUserStore();
      return store.isMember ? 100000 : 500;
    },
  },
  methods: {
    chooseFile() {
      // #ifdef MP-WEIXIN
      uni.chooseMessageFile({
        count: 1,
        type: 'file',
        success: (res) => {
          this.selectedFile = res.tempFiles[0];
        },
      });
      // #endif
      // #ifdef H5
      uni.showToast({ title: 'H5暂不支持文件导入，请使用手动录入', icon: 'none' });
      // #endif
    },
    async handleSubmit() {
      await this.createAvatarRequest(this.chatText || '');
    },
    async handleSkip() {
      await this.createAvatarRequest('');
    },
    async createAvatarRequest(chatMaterial) {
      if (this.submitting) return;
      this.submitting = true;

      try {
        const photos = JSON.parse(uni.getStorageSync('createAvatarPhotos') || '[]');
        const mode = uni.getStorageSync('createAvatarMode');
        const name = uni.getStorageSync('createAvatarName');

        if (!photos.length || !mode || !name) {
          uni.showToast({ title: '创建信息不完整，请重新操作', icon: 'none' });
          return uni.navigateTo({ url: '/pages/upload-photo/upload-photo' });
        }

        // 先上传照片到服务器（这里简化处理，实际需要调用上传接口）
        const photoUrls = photos;

        const avatar = await createAvatar({
          name,
          mode,
          photos: photoUrls,
          chatMaterial: chatMaterial || undefined,
        });

        // 清除临时存储
        uni.removeStorageSync('createAvatarPhotos');
        uni.removeStorageSync('createAvatarMode');
        uni.removeStorageSync('createAvatarName');

        uni.showToast({ title: 'AI分身创建成功，正在训练中...', icon: 'success' });
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' });
        }, 1500);
      } catch (e) {
        uni.showToast({ title: '创建失败: ' + (e.message || '请重试'), icon: 'none' });
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<style scoped>
.tip { color: #999; font-size: 26rpx; margin-bottom: 30rpx; display: block; }
.upload-tabs { display: flex; margin-bottom: 30rpx; gap: 20rpx; }
.tab {
  flex: 1; text-align: center; padding: 20rpx;
  border-radius: 12rpx; background: #25253e;
  color: #999; font-size: 28rpx;
  border: 1rpx solid rgba(212,165,116,0.1);
}
.tab.active { background: #2d2d4a; color: #f0d9b5; border-color: #d4a574; }
.file-upload-box {
  border: 2rpx dashed rgba(212,165,116,0.3);
  border-radius: 16rpx; padding: 60rpx 30rpx;
  text-align: center;
}
.upload-icon { display: block; font-size: 60rpx; margin-bottom: 16rpx; }
.upload-text { display: block; color: #ccc; font-size: 28rpx; margin-bottom: 12rpx; }
.upload-hint { display: block; color: #666; font-size: 22rpx; }
.textarea {
  height: 400rpx; width: 100%; box-sizing: border-box;
  padding: 20rpx; line-height: 1.6;
}
.char-count { display: block; text-align: right; color: #666; font-size: 22rpx; margin-top: 10rpx; }
.btn-group { margin-top: 60rpx; }
.btn-group .btn-secondary { margin-top: 20rpx; }
</style>
