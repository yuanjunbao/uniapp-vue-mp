<template>
  <view class="content">
    <!-- 用户信息区域 -->
    <view class="user-info" v-if="userInfo.nickName">
      <image class="avatar" :src="userInfo.avatarUrl" />
      <view class="user-name">{{ userInfo.nickName }}</view>
    </view>
    <button class="login-btn" v-else @click="getUserInfo">获取用户信息</button>
    
    <!-- 按钮列表区域 -->
    <view class="button-list">
      <button 
        v-for="(item, index) in buttonList" 
        :key="index"
        class="h5-button"
        @click="openH5Page(item.data)"
      >
        {{ item.name }}
      </button>
    </view>
    
    <!-- 消息显示区域 -->
    <view class="message-section" v-if="messages.length > 0">
      <view class="section-title">接收的消息</view>
      <view class="message-list">
        <view class="message-item" v-for="(msg, index) in messages" :key="index">
          <view class="message-time">{{ formatTime(msg.timestamp) }}</view>
          <view class="message-content">{{ JSON.stringify(msg.data) }}</view>
        </view>
      </view>
      <button class="clear-btn" @click="clearMessages">清空消息</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useMessageStore } from '../../stores/message'
import { onShow } from '@dcloudio/uni-app'

// 初始化消息存储
const messageStore = useMessageStore()
// 获取响应式消息列表
const { messages } = storeToRefs(messageStore)

// 用户信息
const userInfo = ref({ nickName: '', avatarUrl: '' })

// H5页面按钮列表
const buttonList = ref([
  { 
    name: '打开H5页面(商品列表)', 
    data: { type: 'product', category: 'electronics', page: 1 } 
  },
  { 
    name: '打开H5页面(个人中心)', 
    data: { type: 'profile', userId: '123456', showSettings: true } 
  },
  { 
    name: '打开H5页面(购物车)', 
    data: { type: 'cart', userId: '123456', items: ['1001', '1002', '1003'] } 
  }
])

// 获取微信用户信息
const getUserInfo = () => {
  uni.getUserProfile({
    desc: '用于完善用户资料',
    success: (res) => {
      userInfo.value = res.userInfo
    },
    fail: (err) => {
      console.error('获取用户信息失败:', err)
    }
  })
}

// 打开H5页面并传递数据
const openH5Page = (data: any) => {
  uni.navigateTo({
    url: `/pages/webview/index?data=${encodeURIComponent(JSON.stringify(data))}`
  })
}

// 格式化时间
const formatTime = (timestamp: number) => {
  const date = new Date(timestamp)
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  const seconds = date.getSeconds().toString().padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

// 清空消息
const clearMessages = () => {
  messageStore.clearMessages()
}

// 页面显示时更新消息列表
onShow(() => {
  console.log('当前消息数量:', messages.value.length)
})
</script>

<style>
.content {
  display: flex;
  flex-direction: column;
  padding: 40rpx;
}

/* 用户信息样式 */
.user-info {
  display: flex;
  align-items: center;
  margin-bottom: 60rpx;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  margin-right: 20rpx;
}

.user-name {
  font-size: 32rpx;
  font-weight: bold;
}

.login-btn {
  width: 200rpx;
  margin: 60rpx auto;
  background-color: #07C160;
  color: white;
}

/* 按钮列表样式 */
.button-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.h5-button {
  width: 100%;
  height: 100rpx;
  background-color: #1989fa;
  color: white;
  font-size: 32rpx;
  border-radius: 10rpx;
}

/* 消息区域样式 */
.message-section {
  margin-top: 60rpx;
  padding: 20rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
}

.section-title {
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  color: #333;
}

.message-list {
  max-height: 500rpx;
  overflow-y: auto;
}

.message-item {
  margin-bottom: 20rpx;
  padding: 20rpx;
  background-color: white;
  border-radius: 10rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.message-time {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 10rpx;
}

.message-content {
  font-size: 28rpx;
  color: #333;
  word-break: break-all;
}

.clear-btn {
  margin-top: 20rpx;
  width: 100%;
  background-color: #f44336;
  color: white;
  font-size: 28rpx;
  border-radius: 10rpx;
}
</style>
