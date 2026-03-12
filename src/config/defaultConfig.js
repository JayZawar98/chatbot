/**
 * Default configuration for the chatbot module
 * These settings can be overridden when initializing the chatbot
 */

export const defaultConfig = {
  // API Configuration
  apiEndpoint: '/api/chat',
  apiAdapter: 'rest', // 'rest' | 'websocket' | 'local'
  apiTimeout: 30000,
  
  // UI Configuration
  theme: 'dark', // 'light' | 'dark' | 'auto'
  mode: 'floating', // 'floating' | 'inline' | 'fullscreen'
  position: 'bottom-right', // 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'
  
  // Behavior
  welcomeMessage: '👋 Hello! How can I help you today?',
  placeholder: 'Type a message...',
  enableHistory: true,
  storageMode: 'localStorage', // 'memory' | 'localStorage' | 'sessionStorage' | 'server'
  maxHistoryLength: 100,
  
  // Context
  projectContext: '',
  contextData: {},
  
  // Features
  enableVoice: false,
  enableFileUpload: false,
  enableMarkdown: true,
  streamResponses: true,
  showTimestamps: true,
  showTypingIndicator: true,
  
  // Styling
  primaryColor: '#6366f1',
  secondaryColor: '#8b5cf6',
  backgroundColor: '#1f2937',
  textColor: '#f9fafb',
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  borderRadius: '12px',
  
  // Custom styles (will be merged with defaults)
  customStyles: {},
  
  // Performance
  lazyLoad: true,
  debounceDelay: 300,
  
  // Security
  sanitizeInput: true,
  sanitizeOutput: true,
  maxMessageLength: 2000,
  
  // Permissions
  allowedOrigins: ['*'], // For CORS
  requireAuth: false,
  
  // Advanced
  debug: false,
  logLevel: 'error', // 'debug' | 'info' | 'warn' | 'error'
}

/**
 * Merge user config with default config
 * @param {Object} userConfig - User-provided configuration
 * @returns {Object} Merged configuration
 */
export function mergeConfig(userConfig = {}) {
  return {
    ...defaultConfig,
    ...userConfig,
    customStyles: {
      ...defaultConfig.customStyles,
      ...(userConfig.customStyles || {})
    },
    contextData: {
      ...defaultConfig.contextData,
      ...(userConfig.contextData || {})
    }
  }
}

/**
 * Validate configuration
 * @param {Object} config - Configuration to validate
 * @throws {Error} If configuration is invalid
 */
export function validateConfig(config) {
  const validThemes = ['light', 'dark', 'auto']
  const validModes = ['floating', 'inline', 'fullscreen']
  const validStorageModes = ['memory', 'localStorage', 'sessionStorage', 'server']
  const validAdapters = ['rest', 'websocket', 'local']
  
  if (!validThemes.includes(config.theme)) {
    throw new Error(`Invalid theme: ${config.theme}. Must be one of: ${validThemes.join(', ')}`)
  }
  
  if (!validModes.includes(config.mode)) {
    throw new Error(`Invalid mode: ${config.mode}. Must be one of: ${validModes.join(', ')}`)
  }
  
  if (!validStorageModes.includes(config.storageMode)) {
    throw new Error(`Invalid storageMode: ${config.storageMode}. Must be one of: ${validStorageModes.join(', ')}`)
  }
  
  if (!validAdapters.includes(config.apiAdapter)) {
    throw new Error(`Invalid apiAdapter: ${config.apiAdapter}. Must be one of: ${validAdapters.join(', ')}`)
  }
  
  if (config.maxMessageLength < 1) {
    throw new Error('maxMessageLength must be greater than 0')
  }
  
  return true
}
