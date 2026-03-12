/**
 * StorageManager - Handles chat history persistence
 * Supports multiple storage modes: memory, localStorage, sessionStorage, server
 */

export class StorageManager {
    constructor(config) {
        this.config = config
        this.mode = config.storageMode
        this.storageKey = `chatbot_history_${config.projectContext || 'default'}`
        this.memoryStore = []
        this.maxLength = config.maxHistoryLength || 100
    }

    /**
     * Add a message to storage
     * @param {Object} message - Message object
     */
    async addMessage(message) {
        switch (this.mode) {
            case 'memory':
                return this.addToMemory(message)
            case 'localStorage':
                return this.addToLocalStorage(message)
            case 'sessionStorage':
                return this.addToSessionStorage(message)
            case 'server':
                return this.addToServer(message)
            default:
                throw new Error(`Unknown storage mode: ${this.mode}`)
        }
    }

    /**
     * Get chat history
     * @returns {Promise<Array>} Array of messages
     */
    async getHistory() {
        switch (this.mode) {
            case 'memory':
                return this.getFromMemory()
            case 'localStorage':
                return this.getFromLocalStorage()
            case 'sessionStorage':
                return this.getFromSessionStorage()
            case 'server':
                return this.getFromServer()
            default:
                return []
        }
    }

    /**
     * Clear chat history
     */
    async clearHistory() {
        switch (this.mode) {
            case 'memory':
                this.memoryStore = []
                break
            case 'localStorage':
                localStorage.removeItem(this.storageKey)
                break
            case 'sessionStorage':
                sessionStorage.removeItem(this.storageKey)
                break
            case 'server':
                await this.clearFromServer()
                break
        }
    }

    // Memory storage methods
    addToMemory(message) {
        this.memoryStore.push(message)
        if (this.memoryStore.length > this.maxLength) {
            this.memoryStore.shift()
        }
        return Promise.resolve()
    }

    getFromMemory() {
        return Promise.resolve([...this.memoryStore])
    }

    // LocalStorage methods
    addToLocalStorage(message) {
        try {
            const history = this.getFromLocalStorageSync()
            history.push(message)
            if (history.length > this.maxLength) {
                history.shift()
            }
            localStorage.setItem(this.storageKey, JSON.stringify(history))
            return Promise.resolve()
        } catch (error) {
            console.error('LocalStorage error:', error)
            return Promise.reject(error)
        }
    }

    getFromLocalStorage() {
        return Promise.resolve(this.getFromLocalStorageSync())
    }

    getFromLocalStorageSync() {
        try {
            const data = localStorage.getItem(this.storageKey)
            return data ? JSON.parse(data) : []
        } catch (error) {
            console.error('LocalStorage parse error:', error)
            return []
        }
    }

    // SessionStorage methods
    addToSessionStorage(message) {
        try {
            const history = this.getFromSessionStorageSync()
            history.push(message)
            if (history.length > this.maxLength) {
                history.shift()
            }
            sessionStorage.setItem(this.storageKey, JSON.stringify(history))
            return Promise.resolve()
        } catch (error) {
            console.error('SessionStorage error:', error)
            return Promise.reject(error)
        }
    }

    getFromSessionStorage() {
        return Promise.resolve(this.getFromSessionStorageSync())
    }

    getFromSessionStorageSync() {
        try {
            const data = sessionStorage.getItem(this.storageKey)
            return data ? JSON.parse(data) : []
        } catch (error) {
            console.error('SessionStorage parse error:', error)
            return []
        }
    }

    // Server storage methods
    async addToServer(message) {
        try {
            const response = await fetch(`${this.config.apiEndpoint}/history`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    projectContext: this.config.projectContext,
                    message
                })
            })

            if (!response.ok) {
                throw new Error(`Server storage failed: ${response.statusText}`)
            }

            return await response.json()
        } catch (error) {
            console.error('Server storage error:', error)
            throw error
        }
    }

    async getFromServer() {
        try {
            const response = await fetch(
                `${this.config.apiEndpoint}/history?projectContext=${this.config.projectContext}`
            )

            if (!response.ok) {
                throw new Error(`Server retrieval failed: ${response.statusText}`)
            }

            const data = await response.json()
            return data.history || []
        } catch (error) {
            console.error('Server retrieval error:', error)
            return []
        }
    }

    async clearFromServer() {
        try {
            const response = await fetch(`${this.config.apiEndpoint}/history`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    projectContext: this.config.projectContext
                })
            })

            if (!response.ok) {
                throw new Error(`Server clear failed: ${response.statusText}`)
            }
        } catch (error) {
            console.error('Server clear error:', error)
            throw error
        }
    }
}
