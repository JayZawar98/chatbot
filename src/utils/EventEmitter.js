/**
 * EventEmitter - Simple event system for the chatbot
 */

export class EventEmitter {
    constructor() {
        this.events = {}
    }

    /**
     * Register an event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    on(event, callback) {
        if (!this.events[event]) {
            this.events[event] = []
        }
        this.events[event].push(callback)
    }

    /**
     * Register a one-time event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    once(event, callback) {
        const onceCallback = (...args) => {
            callback(...args)
            this.off(event, onceCallback)
        }
        this.on(event, onceCallback)
    }

    /**
     * Remove an event listener
     * @param {string} event - Event name
     * @param {Function} callback - Callback function
     */
    off(event, callback) {
        if (!this.events[event]) return

        this.events[event] = this.events[event].filter(cb => cb !== callback)
    }

    /**
     * Emit an event
     * @param {string} event - Event name
     * @param {...any} args - Arguments to pass to callbacks
     */
    emit(event, ...args) {
        if (!this.events[event]) return

        this.events[event].forEach(callback => {
            try {
                callback(...args)
            } catch (error) {
                console.error(`Error in event handler for "${event}":`, error)
            }
        })
    }

    /**
     * Remove all listeners for an event
     * @param {string} event - Event name (optional, removes all if not provided)
     */
    removeAllListeners(event) {
        if (event) {
            delete this.events[event]
        } else {
            this.events = {}
        }
    }
}
