/**
 * WebSocketAdapter - Handles real-time communication via WebSocket
 */

export class WebSocketAdapter {
    constructor(config) {
        this.url = config.wsUrl || config.apiEndpoint.replace('http', 'ws')
        this.ws = null
        this.messageQueue = []
        this.responseHandlers = new Map()
        this.reconnectAttempts = 0
        this.maxReconnectAttempts = 5
        this.reconnectDelay = 1000
    }

    /**
     * Connect to WebSocket server
     */
    connect() {
        return new Promise((resolve, reject) => {
            try {
                this.ws = new WebSocket(this.url)

                this.ws.onopen = () => {
                    console.log('WebSocket connected')
                    this.reconnectAttempts = 0
                    this.flushMessageQueue()
                    resolve()
                }

                this.ws.onmessage = (event) => {
                    this.handleMessage(event.data)
                }

                this.ws.onerror = (error) => {
                    console.error('WebSocket error:', error)
                    reject(error)
                }

                this.ws.onclose = () => {
                    console.log('WebSocket disconnected')
                    this.attemptReconnect()
                }

            } catch (error) {
                reject(error)
            }
        })
    }

    /**
     * Attempt to reconnect
     */
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++
            console.log(`Reconnecting... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)

            setTimeout(() => {
                this.connect().catch(console.error)
            }, this.reconnectDelay * this.reconnectAttempts)
        }
    }

    /**
     * Send a message
     * @param {Object} payload - Message payload
     * @returns {Promise<Object>} Response
     */
    async sendMessage(payload) {
        return new Promise((resolve, reject) => {
            const messageId = this.generateId()
            const message = {
                id: messageId,
                type: 'message',
                ...payload
            }

            // Store response handler
            this.responseHandlers.set(messageId, { resolve, reject })

            // Send message
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify(message))
            } else {
                // Queue message if not connected
                this.messageQueue.push(message)
                this.connect().catch(reject)
            }

            // Timeout after 30 seconds
            setTimeout(() => {
                if (this.responseHandlers.has(messageId)) {
                    this.responseHandlers.delete(messageId)
                    reject(new Error('Message timeout'))
                }
            }, 30000)
        })
    }

    /**
     * Stream a response
     * @param {Object} payload - Message payload
     * @param {Function} onChunk - Callback for each chunk
     * @returns {Promise<void>}
     */
    async streamResponse(payload, onChunk) {
        return new Promise((resolve, reject) => {
            const messageId = this.generateId()
            const message = {
                id: messageId,
                type: 'stream',
                ...payload
            }

            // Store stream handler
            this.responseHandlers.set(messageId, {
                resolve,
                reject,
                onChunk,
                isStream: true
            })

            // Send message
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify(message))
            } else {
                this.messageQueue.push(message)
                this.connect().catch(reject)
            }
        })
    }

    /**
     * Handle incoming message
     * @param {string} data - Message data
     */
    handleMessage(data) {
        try {
            const message = JSON.parse(data)
            const handler = this.responseHandlers.get(message.id)

            if (!handler) return

            if (handler.isStream) {
                // Handle streaming response
                if (message.type === 'chunk') {
                    handler.onChunk(message.content)
                } else if (message.type === 'end') {
                    this.responseHandlers.delete(message.id)
                    handler.resolve()
                } else if (message.type === 'error') {
                    this.responseHandlers.delete(message.id)
                    handler.reject(new Error(message.error))
                }
            } else {
                // Handle standard response
                this.responseHandlers.delete(message.id)
                handler.resolve({
                    content: message.content || message.response || '',
                    metadata: message.metadata || {}
                })
            }

        } catch (error) {
            console.error('Error handling message:', error)
        }
    }

    /**
     * Flush queued messages
     */
    flushMessageQueue() {
        while (this.messageQueue.length > 0) {
            const message = this.messageQueue.shift()
            this.ws.send(JSON.stringify(message))
        }
    }

    /**
     * Generate unique ID
     */
    generateId() {
        return `ws_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    }

    /**
     * Close connection
     */
    close() {
        if (this.ws) {
            this.ws.close()
            this.ws = null
        }
    }
}
