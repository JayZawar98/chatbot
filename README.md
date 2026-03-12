# 🤖 Reusable Chatbot Module

A **production-grade, modular chatbot system** designed for plug-and-play integration across multiple projects.

## ✨ Features

- 🔌 **Plug-and-Play**: Drop into any project with minimal setup
- 🎨 **Highly Configurable**: Customize behavior, styling, and features via config
- 🔄 **Backend Agnostic**: Works with REST, WebSocket, local AI, or cloud providers
- 🎯 **Context-Aware**: Receives and responds based on host application state
- 💾 **Flexible Storage**: Memory, LocalStorage, SessionStorage, or Server DB
- 🎭 **Multiple UI Modes**: Floating widget, inline panel, or custom embedding
- 🔒 **Secure & Isolated**: No global state conflicts, namespaced CSS
- ⚡ **Performance Optimized**: Lazy loading, async streaming, non-blocking

## 🚀 Quick Start

### Installation

```bash
npm install
npm run dev
```

### Basic Integration

```javascript
import Chatbot from './chatbot-module'

const config = {
  apiEndpoint: '/api/chat',
  theme: 'dark',
  projectContext: 'my-app',
  enableHistory: true
}

// React
<Chatbot config={config} />

// Vanilla JS
const chatbot = new Chatbot(config)
chatbot.mount('#chatbot-container')
```

## 📁 Project Structure

```
/chatbot-module
   /components       # UI components
   /core            # Chat engine logic
   /services        # API & storage
   /hooks           # React hooks
   /config          # Default configuration
   /adapters        # Backend adapters
   index.js         # Main export
```

## 🎯 Configuration Options

```javascript
{
  // API Configuration
  apiEndpoint: '/api/chat',
  apiAdapter: 'rest', // 'rest' | 'websocket' | 'local'
  
  // UI Configuration
  theme: 'dark', // 'light' | 'dark' | 'auto'
  mode: 'floating', // 'floating' | 'inline' | 'fullscreen'
  position: 'bottom-right', // For floating mode
  
  // Behavior
  welcomeMessage: 'Hello! How can I help?',
  placeholder: 'Type a message...',
  enableHistory: true,
  storageMode: 'localStorage', // 'memory' | 'localStorage' | 'sessionStorage' | 'server'
  
  // Context
  projectContext: '',
  contextData: {},
  
  // Features
  enableVoice: false,
  enableFileUpload: false,
  enableMarkdown: true,
  streamResponses: true,
  
  // Styling
  primaryColor: '#6366f1',
  fontFamily: 'Inter, sans-serif',
  customStyles: {}
}
```

## 🔌 API Adapters

### REST Adapter
```javascript
import { RESTAdapter } from './chatbot-module/adapters'

const adapter = new RESTAdapter({
  endpoint: '/api/chat',
  headers: { 'Authorization': 'Bearer token' }
})
```

### WebSocket Adapter
```javascript
import { WebSocketAdapter } from './chatbot-module/adapters'

const adapter = new WebSocketAdapter({
  url: 'ws://localhost:8080/chat'
})
```

### Local AI Adapter
```javascript
import { LocalAIAdapter } from './chatbot-module/adapters'

const adapter = new LocalAIAdapter({
  modelPath: './models/llama-7b'
})
```

## 🎨 Demo Applications

### Analytics Dashboard
```bash
npm run demo:analytics
```

### E-commerce Store
```bash
npm run demo:ecommerce
```

## 📚 API Reference

### Chatbot Instance Methods

```javascript
// Set context dynamically
chatbot.setContext({
  currentPage: '/dashboard',
  userRole: 'admin',
  selectedData: {...}
})

// Send message programmatically
chatbot.sendMessage('Hello!')

// Clear chat history
chatbot.clearHistory()

// Toggle visibility
chatbot.show()
chatbot.hide()
chatbot.toggle()
```

### Event Handlers

```javascript
chatbot.on('message', (message) => {
  console.log('User sent:', message)
})

chatbot.on('response', (response) => {
  console.log('Bot replied:', response)
})

chatbot.on('error', (error) => {
  console.error('Error:', error)
})

chatbot.on('open', () => {
  console.log('Chat opened')
})

chatbot.on('close', () => {
  console.log('Chat closed')
})
```

## 🔒 Security

- API tokens stored securely
- Context data sanitized before sending
- XSS protection on rendered messages
- CORS-compliant requests
- Namespaced to avoid conflicts

## 📄 License

MIT
