import { defineStore } from 'pinia'

interface MessageState {
  messages: Array<{ data: any; timestamp: number }>
}

export const useMessageStore = defineStore('message', {
  state: (): MessageState => ({
    messages: []
  }),
  
  actions: {
    // 添加新消息
    addMessage(message: any) {
      this.messages.push({
        data: message,
        timestamp: Date.now()
      })
    },
    
    // 清空所有消息
    clearMessages() {
      this.messages = []
    }
  }
})
