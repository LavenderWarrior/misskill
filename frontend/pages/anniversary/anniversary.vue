<template>
  <view class="container">
    <text class="section-title">纪念日管理</text>

    <!-- 添加纪念日 -->
    <view class="card add-form">
      <input
        v-model="title"
        class="input-field"
        placeholder="纪念日名称（如：认识纪念日）"
        placeholder-style="color: #666;"
      />
      <picker mode="date" @change="onDateChange">
        <view class="input-field date-picker">
          {{ date || '选择日期' }}
        </view>
      </picker>
      <button class="btn-gold" :disabled="!title || !date" @click="addAnniversary">
        添加纪念日
      </button>
    </view>

    <!-- 纪念日列表 -->
    <view v-for="ann in anniversaries" :key="ann.id" class="card ann-card">
      <view class="ann-info">
        <text class="ann-title">{{ ann.title }}</text>
        <text class="ann-date">{{ ann.date }}</text>
      </view>
      <text class="ann-del" @click="removeAnniversary(ann.id)">删除</text>
    </view>

    <view v-if="!anniversaries.length" class="empty-state">
      <text class="empty-text">暂无纪念日，添加一个吧</text>
    </view>
  </view>
</template>

<script>
import { getAnniversaries, createAnniversary, deleteAnniversary } from '../../api/memory';
import { getAvatars } from '../../api/avatar';

export default {
  data() {
    return {
      title: '',
      date: '',
      anniversaries: [],
      avatars: [],
    };
  },
  onLoad() {
    this.load();
  },
  methods: {
    async load() {
      try {
        this.anniversaries = await getAnniversaries();
        this.avatars = await getAvatars();
      } catch (e) {
        console.error(e);
      }
    },
    onDateChange(e) {
      this.date = e.detail.value;
    },
    async addAnniversary() {
      try {
        await createAnniversary({
          avatarId: this.avatars[0]?.id || '',
          title: this.title,
          date: this.date,
        });
        this.title = '';
        this.date = '';
        await this.load();
        uni.showToast({ title: '添加成功', icon: 'success' });
      } catch (e) {
        uni.showToast({ title: '添加失败', icon: 'none' });
      }
    },
    async removeAnniversary(id) {
      try {
        await deleteAnniversary(id);
        await this.load();
      } catch (e) {
        uni.showToast({ title: '删除失败', icon: 'none' });
      }
    },
  },
};
</script>

<style scoped>
.add-form { margin-bottom: 30rpx; }
.add-form .input-field { margin-bottom: 16rpx; }
.date-picker { color: #999; }
.ann-card { display: flex; align-items: center; justify-content: space-between; }
.ann-title { display: block; font-size: 28rpx; color: #e0e0e0; }
.ann-date { display: block; font-size: 24rpx; color: #d4a574; margin-top: 6rpx; }
.ann-del { color: #ff6b6b; font-size: 26rpx; }
.empty-state { text-align: center; padding: 60rpx 0; }
.empty-text { color: #888; }
</style>
