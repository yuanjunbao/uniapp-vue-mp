<template>
  <view class="container">
    <web-view
      ref="wv"
      :src="webViewUrl"
      @onPostMessage="handlePostMessage"
      @message="handleMessage"
      @load="handleLoad"
      @error="handleError"
    ></web-view>
  </view>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick } from "vue";
import { useMessageStore } from "../../stores/message";

// 初始化消息存储
const messageStore = useMessageStore();
const webViewUrl = ref("");
const wv = ref(null);
let _webviewChild: any = null;
let statusBarHeight = 0;
let navbarHeight = 0;
let safeAreaBottom = 0;

// 获取当前页面参数
const getCurrentPageParams = () => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  return currentPage?.options || {};
};


// 生成带随机数和参数的URL避免缓存
const generateUrl = () => {
  const timestamp = Date.now();
  const params = getCurrentPageParams();
  
  // 获取系统信息
  const sysinfo = uni.getSystemInfoSync();
  statusBarHeight = sysinfo.statusBarHeight || 0;
  safeAreaBottom = sysinfo.safeAreaInsets?.bottom || 0;
  
  // 构建URL参数，包含状态栏高度等信息
  let url = `http://localhost:5174?timestamp=${timestamp}&statusBarHeight=${statusBarHeight}&isApp=true`;
  
  // 添加从首页传递的数据
  if (params.data) {
    try {
      const parsedData = JSON.parse(decodeURIComponent(params.data));
      // 将数据作为单独的URL参数传递
      Object.entries(parsedData).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          url += `&${key}=${encodeURIComponent(JSON.stringify(value))}`;
        } else {
          url += `&${key}=${encodeURIComponent(String(value))}`;
        }
      });
    } catch (e) {
      console.error("解析数据失败:", e);
    }
  }

  console.log("生成的H5页面URL:", url);
  return url;
};

// 向H5页面发送消息（增强版，带错误处理）
const postMessageSafe = (data: any) => {
  try {
    if (_webviewChild) {
      // 格式化消息，添加类型和时间戳
      const message = {
        type: 'app_data',
        version: '1.0',
        timestamp: Date.now(),
        data: data
      };
      _webviewChild.evalJS(`receiveAppData(${JSON.stringify(message)})`);
      console.log('向H5发送消息成功:', message);
      return true;
    }
  } catch (e) {
    console.error('通信失败', e);
  }
  return false;
};

// 测试向H5发送复杂数据
const sendComplexData = () => {
  const complexData = {
    userInfo: {
      id: '123',
      name: '测试用户',
      avatar: 'https://example.com/avatar.png'
    },
    config: {
      theme: 'dark',
      fontSize: 16
    },
    permissions: ['read', 'write']
  };
  return postMessageSafe(complexData);
};

onMounted(() => {
  webViewUrl.value = generateUrl();
  
  // 获取导航栏高度
  const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
  navbarHeight = menuButtonInfo?.bottom || 0;
  
});

const handleMessage = (data: any) => {
  console.log("接收到消息handleMessage：", data.detail);
  // 将消息存储到Pinia
  if (data.detail.data) {
    messageStore.addMessage(data.detail.data);
  }
  // 处理来自H5的消息
  handleH5Message(data.detail.data);
};

const handlePostMessage = (data: any) => {
  console.log("接收到消息handlePostMessage：", data.detail);
  // 将消息存储到Pinia
  if (data.detail.data) {
    messageStore.addMessage(data.detail.data);
  }
  // 处理来自H5的消息
  handleH5Message(data.detail.data);
};

// 统一处理H5消息的方法
const handleH5Message = (messageData: any) => {
  if (!messageData) return;
  
  // 处理不同类型的消息
  if (Array.isArray(messageData)) {
    messageData.forEach(item => {
      processMessageItem(item);
    });
  } else {
    processMessageItem(messageData);
  }
};

// 处理单个消息项
const processMessageItem = (item: any) => {
  const { type, action, data } = item;
  
  console.log('处理H5消息:', { type, action });
  
  // 根据消息类型执行不同操作
  switch (type) {
    case 'event':
      // 处理事件类型消息
      if (action === 'pageLoaded') {
        // 页面加载完成，可以发送初始数据
        setTimeout(() => {
          sendComplexData();
        }, 100);
      }
      break;
    case 'request':
      // 处理请求类型消息
      handleH5Request(action, data);
      break;
    default:
      console.log('未知消息类型:', type);
  }
};

// 处理H5的请求
const handleH5Request = (action: string, data: any) => {
  // 根据不同的action执行相应操作
  switch (action) {
    case 'getUserInfo':
      // 返回用户信息
      postMessageSafe({
        type: 'response',
        action: 'getUserInfo',
        data: { userId: '123', userName: '测试用户' }
      });
      break;
    case 'downloadFile':
      // 处理文件下载
      handleFileDownload(data);
      break;
    default:
      console.log('未处理的请求动作:', action);
  }
};

// 处理文件下载（示例）
const handleFileDownload = (fileInfo: any) => {
  console.log('处理文件下载:', fileInfo);
  // 这里应该调用原生下载API
  uni.showToast({
    title: '文件下载功能待实现',
    icon: 'none'
  });
};

const handleLoad = () => {
  console.log("H5页面加载完成");
  // 页面加载完成后，可以进行一些初始化操作
};

const handleError = (e: any) => {
  console.error("H5页面加载错误:", e);
  uni.showToast({
    title: '页面加载失败',
    icon: 'error'
  });
};

// 暴露方法给父组件
defineExpose({
  postMessageSafe,
  sendComplexData
});
</script>

<style scoped>
.container {
  width: 100%;
  height: 100vh;
  position: relative;
}

v-deep::web-view {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}
</style>
