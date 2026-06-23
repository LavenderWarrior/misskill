<template>
  <view class="chat-page">
    <!-- 消息列表 -->
    <scroll-view
      scroll-y
      class="message-list"
      :scroll-top="scrollTop"
      :scroll-into-view="scrollToId"
    >
      <view
        v-for="msg in messages"
        :key="msg.id"
        class="message-row"
        :class="msg.role === 'user' ? 'msg-right' : 'msg-left'"
      >
        <view v-if="msg.role === 'avatar'" class="avatar-bubble">
          <view class="bubble-avatar">
            <text>{{ avatarName.charAt(0) }}</text>
          </view>
          <view class="bubble">
            <text class="bubble-text">{{ msg.content }}</text>
          </view>
        </view>
        <view v-else class="user-bubble">
          <view class="bubble bubble-user">
            <text class="bubble-text">{{ msg.content }}</text>
          </view>
        </view>
      </view>
      <view v-if="loading" class="loading-dots">
        <text class="dot-text">{{ avatarName }}正在输入...</text>
      </view>
      <view :id="'bottom'" />
    </scroll-view>

    <!-- 输入框 -->
    <view class="input-bar">
      <view class="scene-switch" @click="showSceneMenu = !showSceneMenu">
        <text class="scene-icon">🎭</text>
      </view>
      <input
        v-model="inputText"
        class="chat-input"
        placeholder="说点什么..."
        placeholder-style="color: #666;"
        confirm-type="send"
        @confirm="sendMsg"
      />
      <view class="send-btn" @click="sendMsg">
        <text class="send-text">发送</text>
      </view>
    </view>

    <!-- 场景菜单 -->
    <view v-if="showSceneMenu" class="scene-menu">
      <view class="scene-item" @click="setScene('normal')">💬 日常聊天</view>
      <view class="scene-item" @click="setScene('sleep')">🌙 睡前陪伴</view>
      <view class="scene-item" @click="setScene('scene')">🎬 场景模拟</view>
      <view class="scene-item" @click="setScene('emotion')">💝 情绪疏导</view>
    </view>
  </view>
</template>

<script>
import { sendMessage, getHistory } from '../../api/chat';

export default {
  data() {
    return {
      avatarId: '',
      avatarName: '',
      messages: [],
      inputText: '',
      loading: false,
      scrollTop: 0,
      scrollToId: '',
      currentScene: 'normal',
      showSceneMenu: false,
      page: 1,
    };
  },
  onLoad(options) {
    this.avatarId = options.avatarId;
    this.avatarName = options.name || 'TA';
    uni.setNavigationBarTitle({ title: this.avatarName });
    this.loadHistory();
  },
  methods: {
    async loadHistory() {
      try {
        const res = await getHistory(this.avatarId, this.page);
        this.messages = res.messages || [];
        this.$nextTick(() => this.scrollToBottom());
      } catch (e) {
        console.error(e);
      }
    },
    async sendMsg() {
      const text = this.inputText.trim();
      if (!text) return;

      this.inputText = '';
      this.showSceneMenu = false;

      // 先添加用户消息到界面
      this.messages.push({
        id: 'temp-user-' + Date.now(),
        role: 'user',
        content: text,
      });
      this.scrollToBottom();

      this.loading = true;
      try {
        const res = await sendMessage({
          avatarId: this.avatarId,
          content: text,
          scene: this.currentScene,
        });
        // 替换临时消息并添加AI回复
        this.messages.pop();
        this.messages.push(res.userMessage);
        this.messages.push(res.avatarMessage);
      } catch (e) {
        this.messages.push({
          id: 'error-' + Date.now(),
          role: 'avatar',
          content: '抱歉，我暂时无法回复~',
        });
      } finally {
        this.loading = false;
        this.scrollToBottom();
      }
    },
    setScene(scene) {
      this.currentScene = scene;
      this.showSceneMenu = false;
      const names = { normal: '日常聊天', sleep: '睡前陪伴', scene: '场景模拟', emotion: '情绪疏导' };
      uni.showToast({ title: `已切换到${names[scene]}模式`, icon: 'none' });
    },
    scrollToBottom() {
      this.$nextTick(() => {
        this.scrollToId = 'bottom';
      });
    },
  },
};
</script>

<style scoped>
.chat-page {
  display: flex; flex-direction: column;
  height: 100vh; background: #1a1a2e;
}
.message-list { flex: 1; padding: 20rpx; padding-bottom: 20rpx; }
.message-row { margin-bottom: 24rpx; }
.msg-left { display: flex; justify-content: flex-start; }
.msg-right { display: flex; justify-content: flex-end; }
.avatar-bubble { display: flex; align-items: flex-start; max-width: 80%; }
.bubble-avatar {
  width: 64rpx; height: 64rpx; border-radius: 50%;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  display: flex; align-items: center; justify-content: center;
  margin-right: 16rpx; flex-shrink: 0;
  font-size: 28rpx; color: #1a1a2e; font-weight: bold;
}
.user-bubble { display: flex; justify-content: flex-end; max-width: 80%; }
.bubble {
  background: #25253e; border-radius: 20rpx;
  padding: 20rpx 24rpx;
  border: 1rpx solid rgba(212,165,116,0.15);
}
.bubble-user {
  background: linear-gradient(135deg, #d4a574, #c49565);
  border: none;
}
.bubble-user .bubble-text { color: #1a1a2e; }
.bubble-text { font-size: 28rpx; line-height: 1.6; color: #e0e0e0; }
.loading-dots { text-align: left; padding-left: 80rpx; }
.dot-text { color: #888; font-size: 24rpx; }

.input-bar {
  display: flex; align-items: center;
  padding: 16rpx 20rpx; background: #25253e;
  border-top: 1rpx solid rgba(212,165,116,0.1);
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}
.scene-switch { padding: 10rpx; }
.scene-icon { font-size: 40rpx; }
.chat-input {
  flex: 1; background: #2d2d4a; border-radius: 30rpx;
  padding: 16rpx 24rpx; color: #e0e0e0; font-size: 28rpx;
  margin: 0 16rpx;
}
.send-btn {
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  border-radius: 30rpx; padding: 14rpx 30rpx;
}
.send-text { color: #1a1a2e; font-size: 28rpx; font-weight: bold; }

.scene-menu {
  position: absolute; bottom: 120rpx; left: 20rpx;
  background: #2d2d4a; border-radius: 16rpx;
  border: 1rpx solid rgba(212,165,116,0.2);
  padding: 10rpx 0; z-index: 10;
}
.scene-item {
  padding: 20rpx 30rpx; color: #e0e0e0; font-size: 28rpx;
  border-bottom: 1rpx solid rgba(255,255,255,0.05);
}
.scene-item:last-child { border-bottom: none; }
.scene-item:active { background: #35355a; }
</style>
