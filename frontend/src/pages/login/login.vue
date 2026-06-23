<template>
  <view class="container login-page">
    <view class="logo-area">
      <view class="logo-circle">
        <text class="logo-text">回忆杀</text>
      </view>
      <text class="slogan">留存回忆，温暖陪伴</text>
    </view>

    <view class="login-btn-area">
      <button class="btn-gold login-btn" open-type="getUserInfo" @click="handleLogin">
        微信一键登录
      </button>
      <text class="agreement">登录即同意《用户协议》和《隐私政策》</text>
    </view>

    <!-- 会员弹窗 -->
    <view v-if="showMemberPopup" class="popup-mask" @click="closeMemberPopup">
      <view class="member-popup" @click.stop="">
        <text class="popup-title">解锁完整回忆分身</text>
        <view class="popup-illustration">
          <text class="illustration-emoji">💫</text>
        </view>
        <view class="plan-cards">
          <view class="plan-card" @click="selectPlan('monthly')">
            <text class="plan-name">月度会员</text>
            <text class="plan-price">¥9.9</text>
            <text class="plan-desc">30天</text>
          </view>
          <view class="plan-card plan-highlight" @click="selectPlan('yearly')">
            <view class="hot-tag">限时特惠</view>
            <text class="plan-name">年度会员</text>
            <text class="plan-price">¥66.6</text>
            <text class="plan-desc">365天 · 超值</text>
          </view>
        </view>
        <view class="member-benefits">
          <text class="benefit-item">✦ 无限对话次数</text>
          <text class="benefit-item">✦ 语音复刻功能</text>
          <text class="benefit-item">✦ 多分身管理</text>
          <text class="benefit-item">✦ 完整回忆功能</text>
        </view>
        <button class="btn-gold popup-btn" @click="handleSubscribe">立即开通</button>
        <text class="skip-text" @click="closeMemberPopup">先试用普通版</text>
      </view>
    </view>
  </view>
</template>

<script>
import { wxLogin } from '../../api/auth';
import { useUserStore } from '../../store/user';

export default {
  data() {
    return {
      showMemberPopup: false,
      selectedPlan: 'yearly',
    };
  },
  methods: {
    async handleLogin() {
      try {
        // #ifdef MP-WEIXIN
        const { code } = await new Promise((resolve, reject) => {
          uni.login({ success: resolve, fail: reject });
        });
        // #endif
        // #ifdef H5
        const code = 'h5_test_code';
        // #endif

        const res = await wxLogin(code);
        const store = useUserStore();
        store.setToken(res.token);
        store.setNewUser(res.isNewUser);

        if (res.isNewUser) {
          this.showMemberPopup = true;
        } else {
          uni.switchTab({ url: '/pages/index/index' });
        }
      } catch (e) {
        uni.showToast({ title: '登录失败', icon: 'none' });
      }
    },
    selectPlan(plan) {
      this.selectedPlan = plan;
    },
    handleSubscribe() {
      uni.showToast({ title: '正在跳转支付...', icon: 'loading' });
      // TODO: 调用支付API
      setTimeout(() => {
        this.closeMemberPopup();
        uni.switchTab({ url: '/pages/index/index' });
      }, 1500);
    },
    closeMemberPopup() {
      this.showMemberPopup = false;
      uni.switchTab({ url: '/pages/index/index' });
    },
  },
};
</script>

<style scoped>
.login-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding-top: 200rpx;
  padding-bottom: 100rpx;
}
.logo-area { text-align: center; }
.logo-circle {
  width: 200rpx; height: 200rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 30rpx;
}
.logo-text { font-size: 40rpx; font-weight: bold; color: #1a1a2e; }
.slogan { color: #999; font-size: 28rpx; }
.login-btn-area { width: 100%; text-align: center; margin-top: 300rpx; }
.login-btn { width: 80%; margin: 0 auto; }
.agreement { font-size: 22rpx; color: #666; margin-top: 20rpx; display: block; }

/* 会员弹窗 */
.popup-mask {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.7); z-index: 999;
  display: flex; align-items: center; justify-content: center;
}
.member-popup {
  width: 85%; background: linear-gradient(180deg, #2a2a45, #1f1f35);
  border-radius: 30rpx; padding: 50rpx 40rpx;
  border: 2rpx solid rgba(212,165,116,0.4);
  box-shadow: 0 0 40rpx rgba(212,165,116,0.2);
}
.popup-title {
  display: block; text-align: center;
  font-size: 38rpx; font-weight: bold; color: #f0d9b5;
}
.popup-illustration { text-align: center; margin: 30rpx 0; }
.illustration-emoji { font-size: 80rpx; }
.plan-cards { display: flex; gap: 20rpx; margin: 30rpx 0; }
.plan-card {
  flex: 1; background: #2d2d4a; border-radius: 16rpx;
  padding: 24rpx; text-align: center;
  border: 1rpx solid rgba(212,165,116,0.2);
  position: relative;
}
.plan-highlight {
  border-color: #d4a574;
  background: linear-gradient(180deg, #35305a, #2d2d4a);
}
.hot-tag {
  position: absolute; top: -16rpx; right: 16rpx;
  background: linear-gradient(135deg, #d4a574, #f0d9b5);
  color: #1a1a2e; font-size: 20rpx; padding: 4rpx 16rpx;
  border-radius: 20rpx; font-weight: bold;
}
.plan-name { display: block; color: #ccc; font-size: 26rpx; }
.plan-price { display: block; color: #f0d9b5; font-size: 40rpx; font-weight: bold; margin: 10rpx 0; }
.plan-desc { display: block; color: #888; font-size: 22rpx; }
.member-benefits { margin: 20rpx 0; }
.benefit-item { display: block; color: #d4a574; font-size: 26rpx; margin: 10rpx 0; }
.popup-btn { margin-top: 30rpx; }
.skip-text {
  display: block; text-align: center; margin-top: 24rpx;
  color: #666; font-size: 26rpx;
}
</style>
