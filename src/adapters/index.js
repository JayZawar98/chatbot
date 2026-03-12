/**
 * API Adapters - Export all adapters
 */

export { RESTAdapter } from './RESTAdapter.js'
export { WebSocketAdapter } from './WebSocketAdapter.js'
export { LocalAIAdapter } from './LocalAIAdapter.js'

/**
 * Factory function to create the appropriate adapter
 * @param {Object} config - Configuration object
 * @returns {Object} API adapter instance
 */
export function createAdapter(config) {
    switch (config.apiAdapter) {
        case 'rest':
            return new (await import('./RESTAdapter.js')).RESTAdapter(config)
        case 'websocket':
            return new (await import('./WebSocketAdapter.js')).WebSocketAdapter(config)
        case 'local':
            return new (await import('./LocalAIAdapter.js')).LocalAIAdapter(config)
        default:
            throw new Error(`Unknown API adapter: ${config.apiAdapter}`)
    }
}
