<template>
  <view class="container">
    <text class="section-title">时空信件</text>
    <text class="tip">给TA写一封信，AI分身会以TA的口吻回信</text>

    <!-- 写信区域 -->
    <view class="card write-area">
      <view class="avatar-select">
        <text class="input-label">选择收信人</text>
        <picker :range="avatarNames" @change="onAvatarChange">
          <view class="picker-value">{{ selectedAvatarName || '请选择分身' }}</view>
        </picker>
      </view>

      <textarea
        v-model="letterContent"
        class="input-field letter-textarea"
        placeholder="写下你想对TA说的话..."
        placeholder-style="color: #666;"
      />

      <button
        class="btn-gold"
        :disabled="!selectedAvatarId || !letterContent.trim() || sending"
        @click="sendLetter"
      >
        {{ sending ? '正在等待回信...' : '寄出信件' }}
      </button>
    </view>

    <!-- 信件列表 -->
    <view v-if="letters.length" class="letters-list">
      <text class="section-title">往来信件</text>
      <view v-for="letter in letters" :key="letter.id" class="card letter-card">
        <view class="letter-user">
          <text class="letter-label">我写的：</text>
          <text class="letter-text">{{ letter.userContent }}</text>
        </view>
        <view class="letter-divider" />
        <view class="letter-reply">
          <text class="letter-label reply-label">TA的回信：</text>
          <text class="letter-text">{{ letter.replyContent }}</text>
        </view>
        <text class="letter-date">{{ letter.createdAt }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getAvatars } from '../../api/avatar';
import { createLetter, getLetters } from '../../api/memory';

export default {
  data() {
    return {
      avatars: [],
      selectedAvatarId: '',
      selectedAvatarName: '',
      letterContent: '',
      letters: [],
      sending: false,
    };
  },
  computed: {
    avatarNames() {
      return this.avatars.map((a) => a.name);
    },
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
    onAvatarChange(e) {
      const idx = e.detail.value;
      this.selectedAvatarId = this.avatars[idx].id;
      this.selectedAvatarName = this.avatars[idx].name;
      this.loadLetters();
    },
    async loadLetters() {
      if (!this.selectedAvatarId) return;
      try {
        this.letters = await getLetters(this.selectedAvatarId);
      } catch (e) {
        console.error(e);
      }
    },
    async sendLetter() {
      this.sending = true;
      try {
        await createLetter({
          avatarId: this.selectedAvatarId,
          content: this.letterContent,
        });
        this.letterContent = '';
        await this.loadLetters();
        uni.showToast({ title: '收到回信了', icon: 'success' });
      } catch (e) {
        uni.showToast({ title: e.message || '发送失败', icon: 'none' });
      } finally {
        this.sending = false;
      }
    },
  },
};
</script>

<style scoped>
.tip { color: #999; font-size: 26rpx; margin-bottom: 30rpx; display: block; }
.input-label { display: block; color: #ccc; font-size: 28rpx; margin-bottom: 12rpx; }
.picker-value {
  background: #2d2d4a; border: 1rpx solid rgba(212,165,116,0.2);
  border-radius: 12rpx; padding: 16rpx 24rpx; color: #e0e0e0;
  margin-bottom: 20rpx;
}
.letter-textarea { height: 300rpx; width: 100%; box-sizing: border-box; margin-bottom: 20rpx; }
.letters-list { margin-top: 40rpx; }
.letter-card { margin-bottom: 20rpx; }
.letter-label { display: block; color: #888; font-size: 24rpx; margin-bottom: 8rpx; }
.reply-label { color: #d4a574; }
.letter-text { display: block; color: #e0e0e0; font-size: 28rpx; line-height: 1.6; }
.letter-divider { height: 1rpx; background: rgba(212,165,116,0.15); margin: 20rpx 0; }
.letter-date { display: block; color: #666; font-size: 22rpx; margin-top: 12rpx; text-align: right; }
</style>
