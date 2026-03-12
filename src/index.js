/**
 * Main entry point for the chatbot module
 * Exports all components, hooks, and utilities
 */

// Main component
export { Chatbot, useChatbot } from './components/Chatbot.jsx'

// Components
export { ChatWindow } from './components/ChatWindow.jsx'

// Core
export { ChatEngine } from './core/ChatEngine.js'

// Services
export { StorageManager } from './services/StorageManager.js'

// Adapters
export { RESTAdapter, WebSocketAdapter, LocalAIAdapter } from './adapters/index.js'

// Config
export { defaultConfig, mergeConfig, validateConfig } from './config/defaultConfig.js'

// Utils
export { EventEmitter } from './utils/EventEmitter.js'
export { Logger } from './utils/Logger.js'
export { sanitizeMessage, sanitizeHTML, isValidURL, truncate } from './utils/sanitizer.js'

// Default export
export { Chatbot as default } from './components/Chatbot.jsx'
