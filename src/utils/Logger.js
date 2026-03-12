/**
 * Logger - Configurable logging utility
 */

export class Logger {
    constructor(level = 'error') {
        this.level = level
        this.levels = {
            debug: 0,
            info: 1,
            warn: 2,
            error: 3
        }
    }

    /**
     * Check if a log level should be output
     * @param {string} level - Log level
     * @returns {boolean}
     */
    shouldLog(level) {
        return this.levels[level] >= this.levels[this.level]
    }

    /**
     * Format log message
     * @param {string} level - Log level
     * @param {string} message - Log message
     * @param {any} data - Additional data
     * @returns {string}
     */
    format(level, message, data) {
        const timestamp = new Date().toISOString()
        const prefix = `[${timestamp}] [${level.toUpperCase()}]`

        if (data !== undefined) {
            return `${prefix} ${message}`, data
        }
        return `${prefix} ${message}`
    }

    /**
     * Log debug message
     * @param {string} message - Message
     * @param {any} data - Additional data
     */
    debug(message, data) {
        if (this.shouldLog('debug')) {
            if (data !== undefined) {
                console.debug(this.format('debug', message), data)
            } else {
                console.debug(this.format('debug', message))
            }
        }
    }

    /**
     * Log info message
     * @param {string} message - Message
     * @param {any} data - Additional data
     */
    info(message, data) {
        if (this.shouldLog('info')) {
            if (data !== undefined) {
                console.info(this.format('info', message), data)
            } else {
                console.info(this.format('info', message))
            }
        }
    }

    /**
     * Log warning message
     * @param {string} message - Message
     * @param {any} data - Additional data
     */
    warn(message, data) {
        if (this.shouldLog('warn')) {
            if (data !== undefined) {
                console.warn(this.format('warn', message), data)
            } else {
                console.warn(this.format('warn', message))
            }
        }
    }

    /**
     * Log error message
     * @param {string} message - Message
     * @param {any} error - Error object or data
     */
    error(message, error) {
        if (this.shouldLog('error')) {
            if (error !== undefined) {
                console.error(this.format('error', message), error)
            } else {
                console.error(this.format('error', message))
            }
        }
    }
}
