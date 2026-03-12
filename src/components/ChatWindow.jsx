import React, { useState, useEffect, useRef } from 'react'
import './ChatWindow.css'

/**
 * ChatWindow - Main chat interface component
 */
export function ChatWindow({
    messages,
    onSendMessage,
    isProcessing,
    config,
    onClose
}) {
    const [inputValue, setInputValue] = useState('')
    const messagesEndRef = useRef(null)
    const inputRef = useRef(null)

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    const handleSubmit = (e) => {
        e.preventDefault()

        if (!inputValue.trim() || isProcessing) {
            return
        }

        onSendMessage(inputValue)
        setInputValue('')
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit(e)
        }
    }

    return (
        <div className="chatbot-window" data-theme={config.theme}>
            {/* Header */}
            <div className="chatbot-header">
                <div className="chatbot-header-content">
                    <div className="chatbot-avatar">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
                            <circle cx="9" cy="10" r="1" />
                            <circle cx="15" cy="10" r="1" />
                            <path d="M8 15s1.5 2 4 2 4-2 4-2" />
                        </svg>
                    </div>
                    <div className="chatbot-title">
                        <h3>AI Assistant</h3>
                        <span className="chatbot-status">
                            {isProcessing ? 'Typing...' : 'Online'}
                        </span>
                    </div>
                </div>
                {config.mode === 'floating' && (
                    <button className="chatbot-close-btn" onClick={onClose} aria-label="Close chat">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6L6 18M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Messages */}
            <div className="chatbot-messages">
                {messages.length === 0 && (
                    <div className="chatbot-welcome">
                        <div className="chatbot-welcome-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                        </div>
                        <p>{config.welcomeMessage}</p>
                    </div>
                )}

                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        message={message}
                        config={config}
                    />
                ))}

                {isProcessing && config.showTypingIndicator && (
                    <div className="chatbot-typing">
                        <div className="chatbot-typing-dot"></div>
                        <div className="chatbot-typing-dot"></div>
                        <div className="chatbot-typing-dot"></div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form className="chatbot-input-form" onSubmit={handleSubmit}>
                <div className="chatbot-input-wrapper">
                    <textarea
                        ref={inputRef}
                        className="chatbot-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={config.placeholder}
                        disabled={isProcessing}
                        rows={1}
                        maxLength={config.maxMessageLength}
                    />
                    <button
                        type="submit"
                        className="chatbot-send-btn"
                        disabled={!inputValue.trim() || isProcessing}
                        aria-label="Send message"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                        </svg>
                    </button>
                </div>
            </form>
        </div>
    )
}

/**
 * MessageBubble - Individual message component
 */
function MessageBubble({ message, config }) {
    const isUser = message.role === 'user'

    const formatTime = (timestamp) => {
        const date = new Date(timestamp)
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        })
    }

    return (
        <div className={`chatbot-message ${isUser ? 'user' : 'assistant'}`}>
            <div className="chatbot-message-content">
                {config.enableMarkdown ? (
                    <div
                        className="chatbot-message-text"
                        dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }}
                    />
                ) : (
                    <div className="chatbot-message-text">
                        {message.content}
                    </div>
                )}
                {config.showTimestamps && (
                    <span className="chatbot-message-time">
                        {formatTime(message.timestamp)}
                    </span>
                )}
            </div>
        </div>
    )
}

/**
 * Simple markdown formatter
 * @param {string} text - Text to format
 * @returns {string} Formatted HTML
 */
function formatMarkdown(text) {
    let formatted = text

    // Code blocks
    formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>')

    // Inline code
    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>')

    // Bold
    formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')

    // Italic
    formatted = formatted.replace(/\*([^*]+)\*/g, '<em>$1</em>')

    // Links
    formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')

    // Line breaks
    formatted = formatted.replace(/\n/g, '<br>')

    return formatted
}
