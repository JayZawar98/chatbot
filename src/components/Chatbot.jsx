import React from 'react'
import { useChatbot } from '../hooks/useChatbot.js'
import { ChatWindow } from './ChatWindow.jsx'
import './Chatbot.css'

/**
 * Chatbot - Main chatbot component
 * This is the primary export that users will integrate into their apps
 */
export function Chatbot({ config = {}, className = '' }) {
    const chatbot = useChatbot(config)

    const containerClass = `chatbot-container chatbot-mode-${chatbot.config.mode} chatbot-position-${chatbot.config.position} ${className}`

    // Floating mode
    if (chatbot.config.mode === 'floating') {
        return (
            <div className={containerClass}>
                {/* Toggle button */}
                {!chatbot.isOpen && (
                    <button
                        className="chatbot-toggle-btn"
                        onClick={chatbot.show}
                        aria-label="Open chat"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                        {chatbot.messages.length > 0 && (
                            <span className="chatbot-badge">{chatbot.messages.length}</span>
                        )}
                    </button>
                )}

                {/* Chat window */}
                {chatbot.isOpen && (
                    <div className="chatbot-floating-window">
                        <ChatWindow
                            messages={chatbot.messages}
                            onSendMessage={chatbot.sendMessage}
                            isProcessing={chatbot.isProcessing}
                            config={chatbot.config}
                            onClose={chatbot.hide}
                        />
                    </div>
                )}

                {/* Error notification */}
                {chatbot.error && (
                    <div className="chatbot-error-notification">
                        {chatbot.error}
                    </div>
                )}
            </div>
        )
    }

    // Inline mode
    if (chatbot.config.mode === 'inline') {
        return (
            <div className={containerClass}>
                <ChatWindow
                    messages={chatbot.messages}
                    onSendMessage={chatbot.sendMessage}
                    isProcessing={chatbot.isProcessing}
                    config={chatbot.config}
                />

                {chatbot.error && (
                    <div className="chatbot-error-notification">
                        {chatbot.error}
                    </div>
                )}
            </div>
        )
    }

    // Fullscreen mode
    if (chatbot.config.mode === 'fullscreen') {
        return (
            <div className={containerClass}>
                <ChatWindow
                    messages={chatbot.messages}
                    onSendMessage={chatbot.sendMessage}
                    isProcessing={chatbot.isProcessing}
                    config={chatbot.config}
                    onClose={chatbot.hide}
                />

                {chatbot.error && (
                    <div className="chatbot-error-notification">
                        {chatbot.error}
                    </div>
                )}
            </div>
        )
    }

    return null
}

// Export hook for advanced usage
export { useChatbot }
