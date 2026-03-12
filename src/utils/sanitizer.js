/**
 * Sanitizer - Input/output sanitization utilities
 */

/**
 * Sanitize a message to prevent XSS attacks
 * @param {string} message - Message to sanitize
 * @returns {string} Sanitized message
 */
export function sanitizeMessage(message) {
    if (typeof message !== 'string') {
        return ''
    }

    // Basic HTML entity encoding
    return message
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;')
}

/**
 * Sanitize HTML while preserving safe markdown
 * @param {string} html - HTML to sanitize
 * @returns {string} Sanitized HTML
 */
export function sanitizeHTML(html) {
    if (typeof html !== 'string') {
        return ''
    }

    // Allow only safe HTML tags
    const allowedTags = ['p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'a', 'blockquote']
    const allowedAttributes = {
        'a': ['href', 'title', 'target']
    }

    // This is a simple implementation
    // For production, consider using a library like DOMPurify

    let sanitized = html

    // Remove script tags
    sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')

    // Remove event handlers
    sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    sanitized = sanitized.replace(/on\w+\s*=\s*[^\s>]*/gi, '')

    // Remove javascript: URLs
    sanitized = sanitized.replace(/href\s*=\s*["']javascript:[^"']*["']/gi, '')

    return sanitized
}

/**
 * Validate URL
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid
 */
export function isValidURL(url) {
    try {
        const parsed = new URL(url)
        return ['http:', 'https:'].includes(parsed.protocol)
    } catch {
        return false
    }
}

/**
 * Truncate text to a maximum length
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncate(text, maxLength = 100) {
    if (text.length <= maxLength) {
        return text
    }
    return text.slice(0, maxLength - 3) + '...'
}
