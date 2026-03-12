# 🏗️ Chatbot Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        HOST APPLICATION                      │
│  (Analytics Dashboard, E-commerce, Documentation, etc.)     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ Import & Configure
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    CHATBOT MODULE                            │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              UI LAYER (Components)                  │    │
│  │                                                     │    │
│  │  ┌──────────────┐      ┌──────────────┐           │    │
│  │  │   Chatbot    │──────│  ChatWindow  │           │    │
│  │  │  (Container) │      │  (Interface) │           │    │
│  │  └──────────────┘      └──────────────┘           │    │
│  │         │                      │                   │    │
│  │         │                      │                   │    │
│  │         ▼                      ▼                   │    │
│  │  ┌──────────────────────────────────┐             │    │
│  │  │      useChatbot Hook             │             │    │
│  │  │  (State Management & Logic)      │             │    │
│  │  └──────────────────────────────────┘             │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │                                     │
│  ┌────────────────────▼───────────────────────────────┐    │
│  │         CHAT ENGINE LAYER (Core Logic)             │    │
│  │                                                     │    │
│  │  ┌──────────────────────────────────────────────┐ │    │
│  │  │           ChatEngine                         │ │    │
│  │  │  • Message Processing                        │ │    │
│  │  │  • Context Management                        │ │    │
│  │  │  • Event Emission                            │ │    │
│  │  │  • Stream Handling                           │ │    │
│  │  └──────────────────────────────────────────────┘ │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │                                     │
│                       ├─────────────┬──────────────┐        │
│                       ▼             ▼              ▼        │
│  ┌────────────────────────────────────────────────────┐    │
│  │      INTEGRATION LAYER (Services & Adapters)       │    │
│  │                                                     │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────┐ │    │
│  │  │   Storage    │  │     API      │  │  Event   │ │    │
│  │  │   Manager    │  │   Adapters   │  │ Emitter  │ │    │
│  │  └──────────────┘  └──────────────┘  └──────────┘ │    │
│  │         │                  │                        │    │
│  │         ▼                  ▼                        │    │
│  │  ┌──────────┐      ┌─────────────┐                │    │
│  │  │ Memory   │      │    REST     │                │    │
│  │  │LocalStore│      │  WebSocket  │                │    │
│  │  │SessionStr│      │  Local AI   │                │    │
│  │  │ Server   │      └─────────────┘                │    │
│  │  └──────────┘                                      │    │
│  └────────────────────┬───────────────────────────────┘    │
│                       │                                     │
│  ┌────────────────────▼───────────────────────────────┐    │
│  │      CONFIGURATION LAYER (Settings)                │    │
│  │                                                     │    │
│  │  • Default Config                                  │    │
│  │  • User Config (merged)                            │    │
│  │  • Validation                                      │    │
│  │  • Theme, Mode, Features, etc.                     │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ API Calls
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND (AI Provider)                   │
│                                                              │
│  • REST API Server                                          │
│  • WebSocket Server                                         │
│  • Local AI Model                                           │
│  • Cloud AI Service (OpenAI, Anthropic, etc.)              │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow

### Message Send Flow

```
User Types Message
      │
      ▼
ChatWindow (UI)
      │
      ▼
useChatbot Hook
      │
      ▼
ChatEngine.sendMessage()
      │
      ├──────────────┐
      ▼              ▼
StorageManager    APIAdapter
(Save message)    (Send to backend)
      │              │
      │              ▼
      │         Backend API
      │              │
      │              ▼
      │         AI Response
      │              │
      ▼              ▼
EventEmitter ◄───────┘
(emit 'message', 'response')
      │
      ▼
useChatbot Hook
(Update state)
      │
      ▼
ChatWindow (UI)
(Display messages)
```

### Context Update Flow

```
Host App State Changes
      │
      ▼
chatbot.setContext({...})
      │
      ▼
ChatEngine.setContext()
      │
      ├─────────────────┐
      ▼                 ▼
Update Internal    Emit Event
Context            'contextUpdate'
      │                 │
      │                 ▼
      │         Host App Listeners
      │         (optional)
      ▼
Next Message Includes
Updated Context
```

## Component Hierarchy

```
<Chatbot>
  │
  ├─ Mode: Floating
  │   ├─ Toggle Button (when closed)
  │   └─ Floating Window (when open)
  │       └─ <ChatWindow>
  │
  ├─ Mode: Inline
  │   └─ <ChatWindow>
  │
  └─ Mode: Fullscreen
      └─ <ChatWindow>

<ChatWindow>
  ├─ Header
  │   ├─ Avatar
  │   ├─ Title & Status
  │   └─ Close Button (if floating/fullscreen)
  │
  ├─ Messages Container
  │   ├─ Welcome Message (if empty)
  │   ├─ Message Bubbles (user/assistant)
  │   ├─ Typing Indicator (if processing)
  │   └─ Auto-scroll Reference
  │
  └─ Input Form
      ├─ Textarea
      └─ Send Button
```

## State Management

```
useChatbot Hook State:
┌─────────────────────────┐
│ messages: []            │ ← Chat history
│ isProcessing: false     │ ← Loading state
│ isOpen: false           │ ← Visibility (floating mode)
│ error: null             │ ← Error messages
│ config: {...}           │ ← Merged configuration
└─────────────────────────┘

ChatEngine Internal State:
┌─────────────────────────┐
│ context: {...}          │ ← Current context
│ isProcessing: false     │ ← Processing flag
│ apiAdapter: Adapter     │ ← API adapter instance
│ storageManager: Manager │ ← Storage instance
└─────────────────────────┘
```

## Event System

```
ChatEngine Events:
┌─────────────────────────────────────────┐
│ 'message'        → User sent message    │
│ 'response'       → Bot replied          │
│ 'processing'     → Processing state     │
│ 'error'          → Error occurred       │
│ 'stream'         → Streaming chunk      │
│ 'contextUpdate'  → Context changed      │
│ 'historyCleared' → History cleared      │
└─────────────────────────────────────────┘
```

## API Adapter Interface

```javascript
interface APIAdapter {
  // Send a message and get response
  sendMessage(payload): Promise<{
    content: string,
    metadata: object
  }>
  
  // Stream a response
  streamResponse(payload, onChunk): Promise<void>
  
  // Optional: Connect (for WebSocket)
  connect?(): Promise<void>
  
  // Optional: Close (for WebSocket)
  close?(): void
}
```

## Storage Manager Interface

```javascript
interface StorageManager {
  // Add message to storage
  addMessage(message): Promise<void>
  
  // Get chat history
  getHistory(): Promise<Message[]>
  
  // Clear chat history
  clearHistory(): Promise<void>
}
```

## Configuration Flow

```
User Config
      │
      ▼
mergeConfig()
(Merge with defaults)
      │
      ▼
validateConfig()
(Validate settings)
      │
      ▼
Final Config
      │
      ├──────────────┬──────────────┬──────────────┐
      ▼              ▼              ▼              ▼
  ChatEngine    StorageManager  APIAdapter    UI Components
```

## Security Layers

```
User Input
      │
      ▼
Input Validation
(Length, type check)
      │
      ▼
Sanitization
(XSS prevention)
      │
      ▼
ChatEngine
      │
      ▼
API Request
      │
      ▼
Backend
      │
      ▼
Response
      │
      ▼
Output Sanitization
(Safe HTML rendering)
      │
      ▼
Display to User
```

## Integration Points

### 1. Import Module
```javascript
import { Chatbot } from './chatbot-module'
```

### 2. Configure
```javascript
const config = {
  apiEndpoint: '/api/chat',
  theme: 'dark',
  mode: 'floating',
  contextData: {...}
}
```

### 3. Mount Component
```jsx
<Chatbot config={config} />
```

### 4. (Optional) Use Hook for Advanced Control
```javascript
const chatbot = useChatbot(config)
chatbot.setContext({...})
chatbot.sendMessage('...')
```

## Extensibility Points

### Add New API Adapter
```javascript
// 1. Create adapter class
class MyAdapter {
  async sendMessage(payload) { ... }
  async streamResponse(payload, onChunk) { ... }
}

// 2. Register in adapters/index.js
export { MyAdapter }

// 3. Use in config
{ apiAdapter: 'my-adapter' }
```

### Add New Storage Mode
```javascript
// 1. Add method to StorageManager
async addToCustomStorage(message) { ... }

// 2. Update switch statement
case 'custom':
  return this.addToCustomStorage(message)
```

### Customize UI
```javascript
// 1. Override CSS variables
{
  customStyles: {
    '--primary-color': '#ff0000',
    '--border-radius': '8px'
  }
}

// 2. Or create custom component
import { useChatbot } from './chatbot-module'
function MyCustomChat() {
  const chatbot = useChatbot(config)
  return <div>Custom UI using chatbot hook</div>
}
```

## Performance Optimizations

```
┌─────────────────────────────────────┐
│ Lazy Loading                        │
│ • Components loaded on demand       │
│ • Adapters imported dynamically     │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│ Debouncing                          │
│ • Input debounced (300ms default)   │
│ • Prevents excessive API calls      │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│ Async Operations                    │
│ • Non-blocking message sending      │
│ • Streaming responses               │
│ • Background storage operations     │
└─────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────┐
│ Efficient Rendering                 │
│ • React.memo for components         │
│ • useCallback for handlers          │
│ • Virtual scrolling (if needed)     │
└─────────────────────────────────────┘
```

This architecture ensures the chatbot is:
- ✅ **Modular**: Clear separation of concerns
- ✅ **Extensible**: Easy to add new features
- ✅ **Maintainable**: Well-organized code
- ✅ **Performant**: Optimized for speed
- ✅ **Secure**: Multiple security layers
- ✅ **Flexible**: Adapts to any use case
