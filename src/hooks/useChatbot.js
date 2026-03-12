import { useState, useEffect, useCallback, useRef } from 'react'
import { ChatEngine } from '../core/ChatEngine.js'
import { StorageManager } from '../services/StorageManager.js'
import { RESTAdapter } from '../adapters/RESTAdapter.js'
import { WebSocketAdapter } from '../adapters/WebSocketAdapter.js'
import { LocalAIAdapter } from '../adapters/LocalAIAdapter.js'
import { mergeConfig, validateConfig } from '../config/defaultConfig.js'

/**
 * useChatbot - React hook for chatbot functionality
 * @param {Object} userConfig - User configuration
 * @returns {Object} Chatbot state and methods
 */
export function useChatbot(userConfig = {}) {
    const [messages, setMessages] = useState([])
    const [isProcessing, setIsProcessing] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [error, setError] = useState(null)
    const [config, setConfig] = useState(() => mergeConfig(userConfig))

    const chatEngineRef = useRef(null)
    const apiAdapterRef = useRef(null)
    const storageManagerRef = useRef(null)

    // Initialize chatbot
    useEffect(() => {
        try {
            // Validate config
            validateConfig(config)

            // Create storage manager
            storageManagerRef.current = new StorageManager(config)

            // Create API adapter
            switch (config.apiAdapter) {
                case 'rest':
                    apiAdapterRef.current = new RESTAdapter(config)
                    break
                case 'websocket':
                    apiAdapterRef.current = new WebSocketAdapter(config)
                    if (apiAdapterRef.current.connect) {
                        apiAdapterRef.current.connect().catch(console.error)
                    }
                    break
                case 'local':
                    apiAdapterRef.current = new LocalAIAdapter(config)
                    break
                default:
                    throw new Error(`Unknown API adapter: ${config.apiAdapter}`)
            }

            // Create chat engine
            chatEngineRef.current = new ChatEngine(
                config,
                apiAdapterRef.current,
                storageManagerRef.current
            )

            // Set up event listeners
            chatEngineRef.current.on('message', (message) => {
                setMessages(prev => [...prev, message])
            })

            chatEngineRef.current.on('response', (message) => {
                setMessages(prev => [...prev, message])
            })

            chatEngineRef.current.on('processing', (processing) => {
                setIsProcessing(processing)
            })

            chatEngineRef.current.on('error', (err) => {
                setError(err.message || 'An error occurred')
                console.error('Chatbot error:', err)
            })

            chatEngineRef.current.on('stream', ({ chunk, fullContent }) => {
                setMessages(prev => {
                    const newMessages = [...prev]
                    const lastMessage = newMessages[newMessages.length - 1]

                    if (lastMessage && lastMessage.role === 'assistant' && lastMessage.streaming) {
                        lastMessage.content = fullContent
                    } else {
                        newMessages.push({
                            id: `stream_${Date.now()}`,
                            role: 'assistant',
                            content: fullContent,
                            timestamp: Date.now(),
                            streaming: true
                        })
                    }

                    return newMessages
                })
            })

            // Load history
            storageManagerRef.current.getHistory().then(history => {
                setMessages(history)
            })

            // Cleanup
            return () => {
                if (chatEngineRef.current) {
                    chatEngineRef.current.destroy()
                }
                if (apiAdapterRef.current && apiAdapterRef.current.close) {
                    apiAdapterRef.current.close()
                }
            }

        } catch (err) {
            setError(err.message)
            console.error('Chatbot initialization error:', err)
        }
    }, []) // Only run once on mount

    // Send message
    const sendMessage = useCallback(async (message) => {
        if (!chatEngineRef.current) {
            setError('Chatbot not initialized')
            return
        }

        try {
            setError(null)
            await chatEngineRef.current.sendMessage(message)
        } catch (err) {
            setError(err.message || 'Failed to send message')
        }
    }, [])

    // Set context
    const setContext = useCallback((context) => {
        if (chatEngineRef.current) {
            chatEngineRef.current.setContext(context)
        }
    }, [])

    // Get context
    const getContext = useCallback(() => {
        return chatEngineRef.current?.getContext() || {}
    }, [])

    // Clear history
    const clearHistory = useCallback(async () => {
        if (chatEngineRef.current) {
            await chatEngineRef.current.clearHistory()
            setMessages([])
        }
    }, [])

    // Toggle visibility
    const toggle = useCallback(() => {
        setIsOpen(prev => !prev)
    }, [])

    const show = useCallback(() => {
        setIsOpen(true)
    }, [])

    const hide = useCallback(() => {
        setIsOpen(false)
    }, [])

    return {
        // State
        messages,
        isProcessing,
        isOpen,
        error,
        config,

        // Methods
        sendMessage,
        setContext,
        getContext,
        clearHistory,
        toggle,
        show,
        hide,
    }
}
