# bq-vue-mp

基于 uni-app + Vue 3 + TypeScript 的微信小程序项目，与配套的 Vue 3 H5 应用实现深度交互。

## 项目介绍

该项目是一个微信小程序应用，通过 `web-view` 组件嵌入 `bq-vue-h5` 项目，实现了小程序与 H5 应用之间的双向通信机制。

## 技术选型

| 技术/框架 | 版本 | 用途 |
|---------|------|------|
| uni-app | 3.0.x | 跨平台开发框架 |
| Vue | 3.4.x | 前端框架 |
| TypeScript | 4.9.x | 类型系统 |
| Vite | 5.2.x | 构建工具 |
| Pinia | 3.0.x | 状态管理 |
| vue-i18n | 9.1.x | 国际化支持 |

## 核心功能

### 1. H5 嵌入与通信
- 使用 `web-view` 组件嵌入 H5 应用
- 实现小程序向 H5 发送消息
- 实现 H5 向小程序发送消息
- 支持请求-响应式通信模式

### 2. 状态管理
- 使用 Pinia 管理通信消息
- 支持消息的存储与追溯

### 3. 工具类
- 安全的消息发送封装
- 系统信息获取与适配
- URL 参数处理与生成

## 项目结构

```
src/
├── pages/
│   ├── index/           # 首页
│   └── webview/         # web-view 页面（核心）
├── stores/              # Pinia 状态管理
│   └── message.ts       # 消息存储
├── App.vue              # 应用入口组件
├── main.ts              # 应用入口文件
├── manifest.json        # 应用配置
├── pages.json           # 页面配置
└── uni.scss             # 全局样式
```

## 通信流程

### 小程序与 H5 通信架构

```
┌─────────────┐          ┌─────────────┐          ┌─────────────┐
│             │          │             │          │             │
│  小程序      │  ──────▶ │  web-view   │  ──────▶ │  H5 应用     │
│  (uni-app)   │          │  组件        │          │  (Vue 3)    │
│             │          │             │          │             │
└─────────────┘          └─────────────┘          └─────────────┘
         ▲                        ▲                        ▲
         │                        │                        │
         │                        │                        │
         └─────────────┘          └─────────────┘          └─────────────┘
```

### 通信协议

#### 小程序发送消息格式
```typescript
interface MiniProgramMessage {
  type: string;          // 消息类型: app_data, response
  action?: string;       // 动作名称（响应时必填）
  data: any;             // 消息数据
  version: string;       // 协议版本
  timestamp: number;     // 时间戳
}
```

#### H5 发送消息格式
```typescript
interface H5Message {
  type: string;          // 消息类型: event, request, response
  action: string;        // 动作名称
  data: any;             // 消息数据
  timestamp: number;     // 时间戳
  version: string;       // 协议版本
}
```

### 通信方式

#### 1. 小程序 → H5

```typescript
// 安全的消息发送方法
const postMessageSafe = (data: any) => {
  try {
    if (_webviewChild) {
      // 格式化消息
      const message = {
        type: 'app_data',
        version: '1.0',
        timestamp: Date.now(),
        data: data
      };
      // 通过 evalJS 向 H5 发送消息
      _webviewChild.evalJS(`receiveAppData(${JSON.stringify(message)})`);
      console.log('向H5发送消息成功:', message);
      return true;
    }
  } catch (e) {
    console.error('通信失败', e);
  }
  return false;
};

// 示例：发送复杂数据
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
```

#### 2. H5 → 小程序

在小程序中处理 H5 消息：

```typescript
// 处理来自 H5 的消息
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
```

### 消息处理流程

1. **H5 页面加载**：
   - 小程序生成带参数的 H5 URL
   - 加载 `web-view` 组件并传入 URL
   - H5 应用自动检测小程序环境
   - H5 初始化通信工具类

2. **双向通信建立**：
   - H5 通过 `window.wx.miniProgram.postMessage` 发送消息
   - 小程序通过 `web-view` 的 `@onPostMessage` 或 `@message` 事件接收消息
   - 小程序通过 `evalJS` 方法向 H5 发送消息
   - H5 通过全局函数 `receiveAppData` 接收消息

3. **请求-响应模式**：
   - H5 发送带 `action` 的请求消息
   - 小程序根据 `action` 处理请求
   - 小程序返回带 `response` 类型的响应消息
   - H5 根据请求 `action` 匹配响应

## 快速开始

### 安装依赖

```bash
pnpm install
```

### 开发环境

#### 微信小程序

```bash
pnpm run dev:mp-weixin
```

#### H5（用于测试）

```bash
pnpm run dev:h5
```

### 构建生产版本

#### 微信小程序

```bash
pnpm run build:mp-weixin
```

#### H5

```bash
pnpm run build:h5
```

## 开发指南

### web-view 页面配置

在 `pages/webview/index.vue` 中配置：

```vue
<web-view
  ref="wv"
  :src="webViewUrl"
  @onPostMessage="handlePostMessage"
  @message="handleMessage"
  @load="handleLoad"
  @error="handleError"
></web-view>
```

### 状态管理

使用 Pinia 管理通信消息：

```typescript
// stores/message.ts
import { defineStore } from 'pinia';

export interface Message {
  type: string;
  data: any;
  timestamp: number;
}

export const useMessageStore = defineStore('message', {
  state: () => ({
    messages: [] as Message[],
  }),
  actions: {
    addMessage(data: any) {
      const message: Message = {
        type: data.type || 'unknown',
        data: data,
        timestamp: Date.now(),
      };
      this.messages.push(message);
    },
    clearMessages() {
      this.messages = [];
    },
    getMessagesByType(type: string) {
      return this.messages.filter(msg => msg.type === type);
    },
  },
});
```

### 系统信息获取

```typescript
// 获取系统信息
const sysinfo = uni.getSystemInfoSync();
const statusBarHeight = sysinfo.statusBarHeight || 0;
const safeAreaBottom = sysinfo.safeAreaInsets?.bottom || 0;

// 获取导航栏高度
const menuButtonInfo = uni.getMenuButtonBoundingClientRect();
const navbarHeight = menuButtonInfo?.bottom || 0;
```

## 注意事项

1. **web-view 域名配置**：
   - 需要在微信公众平台配置 `web-view` 允许访问的域名
   - 开发环境可使用微信开发者工具的 "不校验合法域名" 选项

2. **通信限制**：
   - 小程序向 H5 发送消息有尺寸限制
   - 复杂数据需要进行适当处理和压缩

3. **安全问题**：
   - 不要在通信中传输敏感信息
   - 对收到的消息进行验证和过滤

4. **兼容性**：
   - 不同平台的 `web-view` 组件可能存在差异
   - 需要做好兼容性测试

## 与 H5 集成

该项目与 `bq-vue-h5` 项目配套使用，集成步骤：

1. 确保 `bq-vue-h5` 项目已启动或已部署
2. 在小程序的 `webview` 页面中配置 H5 URL
3. 实现双方的通信处理器
4. 测试双向通信功能

详细的 H5 集成说明请参考 `bq-vue-h5` 项目文档。

## License

MIT
