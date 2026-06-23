<template>
  <view class="container sleep-page">
    <view class="moon-area">
      <text class="moon">🌙</text>
      <text class="sleep-title">睡前陪伴</text>
      <text class="sleep-desc">让TA用温柔的话语陪你入眠</text>
    </view>

    <!-- 分身选择 -->
    <view class="avatar-select">
      <view
        v-for="avatar in avatars"
        :key="avatar.id"
        class="avatar-chip"
        :class="{ active: selectedAvatar === avatar.id }"
        @click="selectAvatar(avatar)"
      >
        {{ avatar.name }}
      </view>
    </view>

    <!-- 聊天区域 -->
    <scroll-view scroll-y class="sleep-chat">
      <view v-for="msg in messages" :key="msg.id" class="sleep-msg">
        <text v-if="msg.role === 'avatar'" class="sleep-text avatar-text">
          {{ selectedName }}：{{ msg.content }}
        </text>
        <text v-else class="sleep-text user-text">
          我：{{ msg.content }}
        </text>
      </view>
    </scroll-view>

    <view class="sleep-input-bar">
      <input
        v-model="inputText"
        class="chat-input"
        placeholder="说点什么..."
        placeholder-style="color: #555;"
        @confirm="sendMsg"
      />
      <view class="send-btn" @click="sendMsg">
        <text>发送</text>
      </view>
    </view>
  </view>
</template>

<script>
import { getAvatars } from '../../api/avatar';
import { sendMessage } from '../../api/chat';

export default {
  data() {
    return {
      avatars: [],
      selectedAvatar: '',
      selectedName: '',
      messages: [],
      inputText: '',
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
    selectAvatar(avatar) {
      this.selectedAvatar = avatar.id;
      this.selectedName = avatar.name;
      this.messages = [];
    },
    async sendMsg() {
      if (!this.inputText.trim() || !this.selectedAvatar) return;
      const text = this.inputText.trim();
      this.inputText = '';
      this.messages.push({ id: Date.now(), role: 'user', content: text });

      try {
        const res = await sendMessage({
          avatarId: this.selectedAvatar,
          content: text,
          scene: 'sleep',
        });
        this.messages.push(res.avatarMessage);
      } catch (e) {
        this.messages.push({
          id: Date.now() + 1,
          role: 'avatar',
          content: '晚安，早点休息哦~',
        });
      }
    },
  },
};
</script>

<style scoped>
.sleep-page { background: #0d0d1a; min-height: 100vh; }
.moon-area { text-align: center; padding: 60rpx 0 30rpx; }
.moon { font-size: 80rpx; display: block; }
.sleep-title { display: block; font-size: 36rpx; color: #f0d9b5; margin-top: 16rpx; }
.sleep-desc { display: block; font-size: 24rpx; color: #666; margin-top: 10rpx; }
.avatar-select {
  display: flex; flex-wrap: wrap; gap: 16rpx;
  justify-content: center; margin: 30rpx 0;
}
.avatar-chip {
  padding: 12rpx 30rpx; border-radius: 30rpx;
  background: #1a1a2e; color: #888; font-size: 26rpx;
  border: 1rpx solid rgba(212,165,116,0.2);
}
.avatar-chip.active { background: #d4a574; color: #1a1a2e; }
.sleep-chat { height: 500rpx; padding: 20rpx; }
.sleep-msg { margin-bottom: 20rpx; }
.sleep-text { font-size: 28rpx; line-height: 1.8; display: block; }
.avatar-text { color: #f0d9b5; }
.user-text { color: #888; text-align: right; }
.sleep-input-bar {
  display: flex; align-items: center; padding: 16rpx 20rpx;
  background: #1a1a2e;
}
.chat-input {
  flex: 1; background: #25253e; border-radius: 30rpx;
  padding: 16rpx 24rpx; color: #e0e0e0; font-size: 28rpx;
}
.send-btn {
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  border-radius: 30rpx; padding: 14rpx 30rpx; margin-left: 16rpx;
  color: #1a1a2e; font-size: 28rpx;
}
</style>
