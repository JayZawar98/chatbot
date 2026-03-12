/**
 * RESTAdapter - Handles communication with REST APIs
 */

export class RESTAdapter {
    constructor(config) {
        this.endpoint = config.apiEndpoint
        this.timeout = config.apiTimeout || 30000
        this.headers = {
            'Content-Type': 'application/json',
            ...(config.apiHeaders || {})
        }
    }

    /**
     * Send a message to the API
     * @param {Object} payload - Message payload
     * @returns {Promise<Object>} Response
     */
    async sendMessage(payload) {
        try {
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), this.timeout)

            const response = await fetch(this.endpoint, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(payload),
                signal: controller.signal
            })

            clearTimeout(timeoutId)

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status} ${response.statusText}`)
            }

            const data = await response.json()

            return {
                content: data.response || data.message || data.content || '',
                metadata: data.metadata || {}
            }

        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout')
            }
            throw error
        }
    }

    /**
     * Stream a response from the API
     * @param {Object} payload - Message payload
     * @param {Function} onChunk - Callback for each chunk
     * @returns {Promise<void>}
     */
    async streamResponse(payload, onChunk) {
        try {
            const controller = new AbortController()
            const timeoutId = setTimeout(() => controller.abort(), this.timeout)

            const response = await fetch(this.endpoint, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify({ ...payload, stream: true }),
                signal: controller.signal
            })

            clearTimeout(timeoutId)

            if (!response.ok) {
                throw new Error(`API request failed: ${response.status} ${response.statusText}`)
            }

            const reader = response.body.getReader()
            const decoder = new TextDecoder()

            while (true) {
                const { done, value } = await reader.read()

                if (done) break

                const chunk = decoder.decode(value, { stream: true })
                const lines = chunk.split('\n').filter(line => line.trim())

                for (const line of lines) {
                    try {
                        // Handle Server-Sent Events format
                        if (line.startsWith('data: ')) {
                            const data = JSON.parse(line.slice(6))
                            if (data.content) {
                                onChunk(data.content)
                            }
                        } else {
                            // Handle plain text chunks
                            onChunk(chunk)
                        }
                    } catch (e) {
                        // If not JSON, treat as plain text
                        onChunk(line)
                    }
                }
            }

        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Stream timeout')
            }
            throw error
        }
    }
}
