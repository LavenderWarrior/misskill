<template>
  <view class="container">
    <text class="section-title">会员中心</text>

    <!-- 套餐选择 -->
    <view class="plan-cards">
      <view
        class="plan-card"
        :class="{ active: selectedPlan === 'monthly' }"
        @click="selectedPlan = 'monthly'"
      >
        <text class="plan-name">月度会员</text>
        <text class="plan-price">¥9.9</text>
        <text class="plan-period">30天</text>
      </view>
      <view
        class="plan-card plan-highlight"
        :class="{ active: selectedPlan === 'yearly' }"
        @click="selectedPlan = 'yearly'"
      >
        <view class="hot-tag">超值推荐</view>
        <text class="plan-name">年度会员</text>
        <text class="plan-price">¥66.6</text>
        <text class="plan-period">365天</text>
      </view>
    </view>

    <!-- 权益对比 -->
    <view class="benefits-section">
      <text class="section-title">会员专属权益</text>
      <view class="benefit-list">
        <view class="benefit-row">
          <text class="benefit-name">上传照片</text>
          <text class="benefit-free">1张</text>
          <text class="benefit-vip">1~8张</text>
        </view>
        <view class="benefit-row">
          <text class="benefit-name">每日对话</text>
          <text class="benefit-free">10条</text>
          <text class="benefit-vip">无限</text>
        </view>
        <view class="benefit-row">
          <text class="benefit-name">语音复刻</text>
          <text class="benefit-free">不可用</text>
          <text class="benefit-vip">完整支持</text>
        </view>
        <view class="benefit-row">
          <text class="benefit-name">分身数量</text>
          <text class="benefit-free">1个</text>
          <text class="benefit-vip">无限</text>
        </view>
        <view class="benefit-row">
          <text class="benefit-name">照片修复</text>
          <text class="benefit-free">月1次</text>
          <text class="benefit-vip">无限</text>
        </view>
        <view class="benefit-row">
          <text class="benefit-name">时空信件</text>
          <text class="benefit-free">不可用</text>
          <text class="benefit-vip">完整支持</text>
        </view>
        <view class="benefit-row">
          <text class="benefit-name">睡前陪伴</text>
          <text class="benefit-free">不可用</text>
          <text class="benefit-vip">完整支持</text>
        </view>
      </view>
    </view>

    <button class="btn-gold subscribe-btn" @click="handleSubscribe">
      立即开通 {{ selectedPlan === 'monthly' ? '月度会员 ¥9.9' : '年度会员 ¥66.6' }}
    </button>
  </view>
</template>

<script>
import { createOrder } from '../../api/user';

export default {
  data() {
    return { selectedPlan: 'yearly' };
  },
  methods: {
    async handleSubscribe() {
      try {
        const order = await createOrder(this.selectedPlan);
        uni.showToast({ title: `订单已创建: ${order.orderNo}`, icon: 'none' });
        // TODO: 接入微信支付
      } catch (e) {
        uni.showToast({ title: '创建订单失败', icon: 'none' });
      }
    },
  },
};
</script>

<style scoped>
.plan-cards { display: flex; gap: 20rpx; margin: 30rpx 0; }
.plan-card {
  flex: 1; background: #25253e; border-radius: 20rpx;
  padding: 30rpx; text-align: center; position: relative;
  border: 2rpx solid rgba(212,165,116,0.2);
}
.plan-card.active { border-color: #d4a574; box-shadow: 0 0 20rpx rgba(212,165,116,0.3); }
.plan-highlight { background: linear-gradient(180deg, #2d284a, #25253e); }
.hot-tag {
  position: absolute; top: -16rpx; right: 16rpx;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  color: #1a1a2e; font-size: 20rpx; padding: 4rpx 16rpx;
  border-radius: 20rpx; font-weight: bold;
}
.plan-name { display: block; color: #ccc; font-size: 26rpx; }
.plan-price { display: block; color: #f0d9b5; font-size: 48rpx; font-weight: bold; margin: 12rpx 0; }
.plan-period { display: block; color: #888; font-size: 24rpx; }

.benefits-section { margin-top: 40rpx; }
.benefit-list { background: #25253e; border-radius: 16rpx; overflow: hidden; }
.benefit-row {
  display: flex; padding: 24rpx 20rpx;
  border-bottom: 1rpx solid rgba(255,255,255,0.05);
}
.benefit-row:last-child { border-bottom: none; }
.benefit-name { flex: 1; color: #e0e0e0; font-size: 26rpx; }
.benefit-free { width: 140rpx; text-align: center; color: #888; font-size: 24rpx; }
.benefit-vip { width: 140rpx; text-align: center; color: #d4a574; font-size: 24rpx; font-weight: bold; }

.subscribe-btn { margin-top: 60rpx; }
</style>
