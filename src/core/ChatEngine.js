/**
 * ChatEngine - Core message handling and processing logic
 * This is the brain of the chatbot, handling all message flow
 */

import { EventEmitter } from '../utils/EventEmitter.js'
import { sanitizeMessage } from '../utils/sanitizer.js'
import { Logger } from '../utils/Logger.js'

export class ChatEngine extends EventEmitter {
    constructor(config, apiAdapter, storageManager) {
        super()
        this.config = config
        this.apiAdapter = apiAdapter
        this.storageManager = storageManager
        this.logger = new Logger(config.logLevel)
        this.context = { ...config.contextData }
        this.isProcessing = false

        this.logger.info('ChatEngine initialized', { config })
    }

    /**
     * Send a message and get a response
     * @param {string} message - User message
     * @returns {Promise<Object>} Response object
     */
    async sendMessage(message) {
        try {
            // Validate message
            if (!message || typeof message !== 'string') {
                throw new Error('Invalid message')
            }

            if (message.length > this.config.maxMessageLength) {
                throw new Error(`Message exceeds maximum length of ${this.config.maxMessageLength}`)
            }

            // Sanitize input
            const sanitizedMessage = this.config.sanitizeInput
                ? sanitizeMessage(message)
                : message

            // Create message object
            const userMessage = {
                id: this.generateId(),
                role: 'user',
                content: sanitizedMessage,
                timestamp: Date.now(),
                context: this.context
            }

            // Emit message event
            this.emit('message', userMessage)

            // Store message
            await this.storageManager.addMessage(userMessage)

            // Set processing state
            this.isProcessing = true
            this.emit('processing', true)

            // Get response from API
            let response
            if (this.config.streamResponses) {
                response = await this.streamResponse(userMessage)
            } else {
                response = await this.getResponse(userMessage)
            }

            // Create response object
            const botMessage = {
                id: this.generateId(),
                role: 'assistant',
                content: response.content,
                timestamp: Date.now(),
                metadata: response.metadata || {}
            }

            // Sanitize output
            if (this.config.sanitizeOutput) {
                botMessage.content = sanitizeMessage(botMessage.content)
            }

            // Emit response event
            this.emit('response', botMessage)

            // Store response
            await this.storageManager.addMessage(botMessage)

            // Reset processing state
            this.isProcessing = false
            this.emit('processing', false)

            return botMessage

        } catch (error) {
            this.logger.error('Error sending message', error)
            this.isProcessing = false
            this.emit('processing', false)
            this.emit('error', error)
            throw error
        }
    }

    /**
     * Get a standard response from the API
     * @param {Object} message - Message object
     * @returns {Promise<Object>} Response
     */
    async getResponse(message) {
        try {
            const history = await this.storageManager.getHistory()
            const payload = {
                message: message.content,
                context: this.context,
                history: history.slice(-10), // Last 10 messages for context
                projectContext: this.config.projectContext
            }

            const response = await this.apiAdapter.sendMessage(payload)
            return response

        } catch (error) {
            this.logger.error('Error getting response', error)
            throw error
        }
    }

    /**
     * Stream a response from the API
     * @param {Object} message - Message object
     * @returns {Promise<Object>} Complete response
     */
    async streamResponse(message) {
        try {
            const history = await this.storageManager.getHistory()
            const payload = {
                message: message.content,
                context: this.context,
                history: history.slice(-10),
                projectContext: this.config.projectContext
            }

            let fullContent = ''
            const streamId = this.generateId()

            await this.apiAdapter.streamResponse(payload, (chunk) => {
                fullContent += chunk
                this.emit('stream', {
                    id: streamId,
                    chunk,
                    fullContent
                })
            })

            return {
                content: fullContent,
                metadata: { streamed: true }
            }

        } catch (error) {
            this.logger.error('Error streaming response', error)
            throw error
        }
    }

    /**
     * Set context for the chatbot
     * @param {Object} context - Context data
     */
    setContext(context) {
        this.context = { ...this.context, ...context }
        this.logger.debug('Context updated', this.context)
        this.emit('contextUpdate', this.context)
    }

    /**
     * Get current context
     * @returns {Object} Current context
     */
    getContext() {
        return { ...this.context }
    }

    /**
     * Clear chat history
     */
    async clearHistory() {
        await this.storageManager.clearHistory()
        this.emit('historyCleared')
        this.logger.info('History cleared')
    }

    /**
     * Get chat history
     * @returns {Promise<Array>} Chat history
     */
    async getHistory() {
        return await this.storageManager.getHistory()
    }

    /**
     * Generate unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    /**
     * Destroy the chat engine
     */
    destroy() {
        this.removeAllListeners()
        this.logger.info('ChatEngine destroyed')
    }
}
