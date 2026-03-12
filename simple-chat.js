// Chat state
let messages = [];
let attachments = [];
let currentFilter = 'all';
let linkMetadataCache = {};
let currentConversationId = localStorage.getItem('currentConversationId');

// API Configuration
const host = window.location.hostname || 'localhost';
const API_BASE_URL = `http://${host}:5000`;
console.log("API_BASE_URL initialized as:", API_BASE_URL);

let isSidebarLocked = localStorage.getItem('sidebarLocked') === 'true';

// Load messages from backend on startup
window.addEventListener('DOMContentLoaded', async () => {
    // Initialize sidebar state
    const sidebar = document.getElementById('historySidebar');
    if (isSidebarLocked) {
        sidebar.classList.remove('collapsed');
    }

    if (!currentConversationId) {
        await startNewConversation();
    } else {
        await loadMessagesFromServer();
    }
    updateHistoryLog();
});

// Sidebar Interaction Functions
function toggleSidebar(event) {
    if (event) event.stopPropagation();
    const sidebar = document.getElementById('historySidebar');
    isSidebarLocked = !isSidebarLocked;
    localStorage.setItem('sidebarLocked', isSidebarLocked);

    if (isSidebarLocked) {
        sidebar.classList.remove('collapsed');
    } else {
        sidebar.classList.add('collapsed');
    }
}

function expandSidebar() {
    const sidebar = document.getElementById('historySidebar');
    sidebar.classList.remove('collapsed');
}

function collapseSidebar() {
    const sidebar = document.getElementById('historySidebar');
    if (!isSidebarLocked) {
        sidebar.classList.add('collapsed');
    }
}

async function loadConversation(id) {
    currentConversationId = id;
    localStorage.setItem('currentConversationId', id);
    await loadMessagesFromServer();
    updateHistoryLog();

    // Auto collapse if not locked
    if (!isSidebarLocked) {
        collapseSidebar();
    }
}

async function loadAllSessions() {
    const container = document.getElementById('historyContainer');
    container.innerHTML = '<div class="history-empty"><p>Loading sessions...</p></div>';

    try {
        const response = await fetch(`${API_BASE_URL}/api/conversations`);
        const data = await response.json();

        if (data.conversations && data.conversations.length > 0) {
            container.innerHTML = data.conversations.map(conv => `
                <div class="conversation-item ${conv.id == currentConversationId ? 'active' : ''}" 
                     onclick="loadConversation(${conv.id})">
                    <div class="conv-id">Session #${conv.id}</div>
                    <div class="conv-date">${new Date(conv.created_at).toLocaleString()}</div>
                </div>
            `).join('');
        } else {
            container.innerHTML = '<div class="history-empty"><p>No sessions found</p></div>';
        }
    } catch (e) {
        container.innerHTML = '<div class="history-empty text-danger"><p>Error loading sessions</p></div>';
    }
}

async function startNewConversation() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/conversations`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: 'guest_user' })
        });
        const data = await response.json();
        currentConversationId = data.conversation_id;
        localStorage.setItem('currentConversationId', currentConversationId);
        messages = [];
        document.getElementById('messagesContainer').innerHTML = '';
        console.log("New conversation started:", currentConversationId);
    } catch (e) {
        console.error("Failed to start conversation:", e);
    }
}

async function loadMessagesFromServer() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/history/${currentConversationId}`);
        const data = await response.json();

        if (data.history) {
            messages = data.history.map(msg => ({
                id: msg.id || Date.now() + Math.random(),
                sender: msg.sender,
                text: msg.message_type === 'text' ? msg.message : 'Sent an image',
                timestamp: msg.created_at,
                media: msg.message_type === 'image' ? [{ type: 'image', data: msg.message }] : [],
                links: msg.message_type === 'text' ? detectURLs(msg.message) : [],
                linkMetadata: []
            }));

            document.getElementById('messagesContainer').innerHTML = '';
            messages.forEach(msg => displayMessage(msg));
            scrollToBottom();
        }
    } catch (e) {
        console.error("Failed to load history:", e);
    }
}

// Auto-resize textarea
function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
}

// Handle keyboard shortcuts
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Handle file selection
function handleFileSelect(event) {
    const files = Array.from(event.target.files);

    files.forEach(file => {
        if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
            const reader = new FileReader();

            reader.onload = (e) => {
                attachments.push({
                    type: file.type.startsWith('image/') ? 'image' : 'video',
                    data: e.target.result,
                    name: file.name
                });
                updateAttachmentPreview();
            };

            reader.readAsDataURL(file);
        }
    });

    // Reset file input
    event.target.value = '';
}

// Update attachment preview
function updateAttachmentPreview() {
    const preview = document.getElementById('attachmentPreview');

    if (attachments.length === 0) {
        preview.innerHTML = '';
        return;
    }

    preview.innerHTML = attachments.map((attachment, index) => `
    <div class="preview-item">
      ${attachment.type === 'image'
            ? `<img src="${attachment.data}" alt="${attachment.name}">`
            : `<video src="${attachment.data}"></video>`
        }
      <button class="preview-remove" onclick="removeAttachment(${index})">×</button>
    </div>
  `).join('');
}

// Remove attachment
function removeAttachment(index) {
    attachments.splice(index, 1);
    updateAttachmentPreview();
}

// Detect URLs in text
function detectURLs(text) {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.match(urlRegex) || [];
}

// Detect platform from URL
function detectPlatform(url) {
    if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('instagram.com')) return 'instagram';
    if (url.includes('github.com')) return 'github';
    if (url.match(/\.(jpg|jpeg|png|gif|webp)$/i)) return 'image';
    if (url.match(/\.(mp4|webm|mov)$/i)) return 'video';
    return 'generic';
}

// Fetch link metadata (mock implementation)
async function fetchLinkMetadata(url) {
    // Check cache first
    if (linkMetadataCache[url]) {
        return linkMetadataCache[url];
    }

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const platform = detectPlatform(url);
    let metadata = {};

    // Mock metadata based on platform
    switch (platform) {
        case 'twitter':
            metadata = {
                platform: 'twitter',
                title: 'Tweet from @username',
                description: 'This is a sample tweet with some content that would normally be fetched from the Twitter API.',
                image: 'https://via.placeholder.com/600x314/1da1f2/ffffff?text=Twitter+Post',
                author: '@username',
                siteName: 'X (Twitter)',
                url: url
            };
            break;

        case 'youtube':
            metadata = {
                platform: 'youtube',
                title: 'Sample YouTube Video Title',
                description: 'This is a sample YouTube video description that would be fetched from the YouTube API.',
                image: 'https://via.placeholder.com/480x360/ff0000/ffffff?text=YouTube+Video',
                author: 'Channel Name',
                siteName: 'YouTube',
                url: url
            };
            break;

        case 'instagram':
            metadata = {
                platform: 'instagram',
                title: 'Instagram Post',
                description: 'Photo by @username on Instagram',
                image: 'https://via.placeholder.com/400x400/e4405f/ffffff?text=Instagram+Post',
                author: '@username',
                siteName: 'Instagram',
                url: url
            };
            break;

        case 'github':
            metadata = {
                platform: 'github',
                title: 'GitHub Repository',
                description: 'A sample repository description from GitHub',
                image: 'https://via.placeholder.com/600x314/6e5494/ffffff?text=GitHub+Repo',
                author: 'username',
                siteName: 'GitHub',
                url: url
            };
            break;

        case 'image':
            metadata = {
                platform: 'image',
                title: 'Image',
                image: url,
                url: url,
                type: 'image'
            };
            break;

        case 'video':
            metadata = {
                platform: 'video',
                title: 'Video',
                video: url,
                url: url,
                type: 'video'
            };
            break;

        default:
            metadata = {
                platform: 'generic',
                title: 'Link Preview',
                description: 'Click to open this link',
                url: url,
                siteName: new URL(url).hostname
            };
    }

    // Cache the metadata
    linkMetadataCache[url] = metadata;
    return metadata;
}

// Send message
async function sendMessage() {
    const input = document.getElementById('messageInput');
    const text = input.value.trim();

    if (!text && attachments.length === 0) return;

    // Detect links
    const links = detectURLs(text);

    // Create message object
    const message = {
        id: Date.now(),
        sender: 'user',
        text: text,
        timestamp: new Date().toISOString(),
        media: [...attachments],
        links: links,
        linkMetadata: []
    };

    // Add to messages array
    messages.push(message);

    // Display message (with loading state for links)
    displayMessage(message);
    scrollToBottom();

    // Clear input and attachments
    input.value = '';
    input.style.height = 'auto';
    attachments = [];
    updateAttachmentPreview();

    // Fetch link metadata asynchronously
    if (links.length > 0) {
        for (const link of links) {
            const metadata = await fetchLinkMetadata(link);
            message.linkMetadata.push(metadata);

            // Update the message display with metadata
            updateMessageWithMetadata(message.id, message);
            scrollToBottom();
        }
    }

    // Save to localStorage (optional fallback)
    saveMessages();

    // Update history
    updateHistoryLog();

    // Send to backend and get response
    sendToBackend(message);
}

// Update message with fetched metadata
function updateMessageWithMetadata(messageId, message) {
    const messageElement = document.querySelector(`[data-id="${messageId}"]`);
    if (messageElement) {
        const contentWrapper = messageElement.querySelector('.message-content-wrapper');
        if (contentWrapper) {
            // Remove loading embeds
            contentWrapper.querySelectorAll('.embed-loading').forEach(el => el.remove());

            // Add rich embeds
            const embedsHTML = message.linkMetadata.map(metadata => createEmbedHTML(metadata)).join('');
            contentWrapper.insertAdjacentHTML('beforeend', embedsHTML);
        }
    }
}

// Create Discord-style embed HTML
function createEmbedHTML(metadata) {
    const platformClass = metadata.platform || 'generic';

    let html = `<div class="link-embed ${platformClass}">`;

    // Provider/Site name
    if (metadata.siteName) {
        html += `
      <div class="embed-provider">
        <div class="embed-provider-icon">${getPlatformIcon(metadata.platform)}</div>
        <div class="embed-provider-name">${escapeHTML(metadata.siteName)}</div>
      </div>
    `;
    }

    // Author
    if (metadata.author) {
        html += `
      <div class="embed-author">
        <div class="embed-author-name">${escapeHTML(metadata.author)}</div>
      </div>
    `;
    }

    // Title
    if (metadata.title) {
        html += `
      <div class="embed-title" onclick="window.open('${metadata.url}', '_blank')">
        ${escapeHTML(metadata.title)}
      </div>
    `;
    }

    // Description
    if (metadata.description) {
        html += `
      <div class="embed-description">
        ${escapeHTML(metadata.description)}
      </div>
    `;
    }

    // Image
    if (metadata.image) {
        html += `
      <img src="${metadata.image}" class="embed-image" onclick="openImageModal('${metadata.image}', '${escapeHTML(metadata.title || 'Image')}')" alt="${escapeHTML(metadata.title || 'Preview')}">
    `;
    }

    // Video
    if (metadata.video) {
        html += `
      <video src="${metadata.video}" class="embed-video" controls></video>
    `;
    }

    // Footer
    if (metadata.siteName) {
        html += `
      <div class="embed-footer">
        <div class="embed-footer-text">${escapeHTML(metadata.siteName)}</div>
      </div>
    `;
    }

    html += `</div>`;
    return html;
}

// Get platform icon
function getPlatformIcon(platform) {
    const icons = {
        twitter: '𝕏',
        youtube: '▶',
        instagram: '📷',
        github: '⚡',
        image: '🖼',
        video: '🎥',
        generic: '🔗'
    };
    return icons[platform] || '🔗';
}

// Section for history sidebar interaction...

// Show typing indicator
function showTypingIndicator() {
    const container = document.getElementById('messagesContainer');

    const typingDiv = document.createElement('div');
    typingDiv.className = 'message-group typing-indicator';
    typingDiv.id = 'typing-indicator';

    typingDiv.innerHTML = `
    <div class="message-header">
      <div class="message-avatar">🤖</div>
      <span class="message-author bot">Bot</span>
      <span class="message-timestamp">typing...</span>
    </div>
    <div class="message-content-wrapper">
      <div class="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  `;

    container.appendChild(typingDiv);
    scrollToBottom();
}

// Evaluation Matrix UI Functions
function openEvaluationMatrix() {
    const modal = document.getElementById('evaluationModal');
    modal.style.display = 'flex';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    loadEvaluationMatrix();
}

async function loadEvaluationMatrix() {
    const tbody = document.getElementById('evalTableBody');
    const sampleCountEl = document.getElementById('evalSampleCount');
    const aggregateEl = document.getElementById('evalAggregate');

    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" class="eval-empty">Loading data…</td></tr>';

    try {
        // Use current hostname to avoid localhost vs 127.0.0.1 issues
        const host = window.location.hostname || 'localhost';
        const url = `http://${host}:5000/api/evaluation/matrix`;

        console.log('Fetching evaluation matrix from:', url);

        // Add a timeout to avoid infinite loading
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

        const response = await fetch(url, { signal: controller.signal });
        clearTimeout(timeoutId);

        console.log('Matrix response status:', response.status);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

        const data = await response.json();
        console.log('Matrix data received:', data);
        if (!data.success) throw new Error(data.error || 'Server reported failure');

        const { logs, stats } = data.matrix;

        // Update stats bar
        if (sampleCountEl) sampleCountEl.textContent = stats.sample_count ?? 0;
        if (aggregateEl) {
            const avgPct = stats.avg_accuracy !== null && stats.avg_accuracy !== undefined
                ? (stats.avg_accuracy * 100).toFixed(1) + '%'
                : '—';
            aggregateEl.textContent = avgPct;
        }

        // Render rows
        if (!logs || logs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="eval-empty">No evaluation data yet. Run a shirt design transfer to generate data.</td></tr>';
            return;
        }

        let html = '';
        logs.forEach(log => {
            const gcsVal = log.gcs !== null ? parseFloat(log.gcs) : 0;
            const ssimVal = log.ssim !== null ? parseFloat(log.ssim) : 0;
            const scoreVal = log.overall_score !== null ? parseFloat(log.overall_score) : 0;

            const ts = log.created_at
                ? new Date(log.created_at).toLocaleString('en-GB')
                : '—';

            html += `<tr>
                <td>${log.session_id ?? log.id}</td>
                <td><span class="eval-score ${scoreClass(gcsVal)}">${(gcsVal * 100).toFixed(1)}%</span></td>
                <td><span class="eval-score ${scoreClass(ssimVal)}">${(ssimVal * 100).toFixed(1)}%</span></td>
                <td><span class="eval-score ${scoreClass(scoreVal)}">${(scoreVal * 100).toFixed(1)}%</span></td>
                <td class="eval-timestamp">${ts}</td>
            </tr>`;
        });
        tbody.innerHTML = html;

    } catch (err) {
        console.error('Matrix fetch failed:', err);
        tbody.innerHTML = `<tr><td colspan="5" class="eval-empty" style="color:#ff4d4d">⚠️ Error: ${err.message}</td></tr>`;
    }
}

function closeEvaluationModal() {
    document.getElementById('evaluationModal').style.display = 'none';
}

function scoreClass(val) {
    const pct = val * 100;
    if (pct >= 80) return 'high';  // Green
    if (pct >= 70) return 'mid';   // Amber
    return 'low';                  // Red
}

// Legacy alias kept for any callers
function getScoreClass(score) {
    return 'eval-score ' + scoreClass(score);
}


// Hide typing indicator
function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

// Scroll to bottom of messages
function scrollToBottom() {
    const container = document.getElementById('messagesContainer');
    container.scrollTop = container.scrollHeight;
}

// Send message to backend and get response
async function sendToBackend(userMessage) {
    try {
        showTypingIndicator();

        const endpoint = userMessage.media.length > 0 ? '/api/analyze-image' : '/api/chat';
        const payload = {
            message: userMessage.text,
            conversation_id: currentConversationId,
            context: {
                hasMedia: userMessage.media.length > 0,
                hasLinks: userMessage.links.length > 0
            }
        };

        if (userMessage.media.length > 0) {
            payload.image = userMessage.media[0].data;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error(`API error: ${response.status}`);
        const data = await response.json();
        hideTypingIndicator();

        const botMessage = {
            id: Date.now(),
            sender: 'bot',
            text: data.reply,
            timestamp: new Date().toISOString(),
            media: [],
            links: detectURLs(data.reply),
            linkMetadata: []
        };

        messages.push(botMessage);
        displayMessage(botMessage);

        if (botMessage.links.length > 0) {
            for (const link of botMessage.links) {
                const metadata = await fetchLinkMetadata(link);
                botMessage.linkMetadata.push(metadata);
                updateMessageWithMetadata(botMessage.id, botMessage);
            }
        }

        updateHistoryLog();
        scrollToBottom();
    } catch (error) {
        console.error('Error:', error);
        hideTypingIndicator();
        displayMessage({
            sender: 'bot',
            text: "⚠️ Connection error. Please check if the server is running on port 5000.",
            timestamp: new Date().toISOString()
        });
    }
}

// Legacy function kept for compatibility if needed, but we now use sendToBackend
async function sendBotResponse(userMessage) {
    return sendToBackend(userMessage);
}

// Display message in chat (Discord style)
function displayMessage(message) {
    const container = document.getElementById('messagesContainer');

    // Remove welcome message if exists
    const welcome = container.querySelector('.welcome-message');
    if (welcome) {
        welcome.remove();
    }

    const messageGroup = document.createElement('div');
    messageGroup.className = 'message-group';
    messageGroup.dataset.id = message.id;

    const avatar = message.sender === 'user' ? '👤' : '🤖';
    const author = message.sender === 'user' ? 'You' : 'Bot';
    const authorClass = message.sender;

    // Message header
    let html = `
    <div class="message-header">
      <div class="message-avatar">${avatar}</div>
      <span class="message-author ${authorClass}">${author}</span>
      <span class="message-timestamp">${formatTime(message.timestamp)}</span>
    </div>
  `;

    // Message content wrapper
    html += `<div class="message-content-wrapper">`;

    // Text content
    if (message.text) {
        html += `<div class="message-text">${escapeHTML(message.text)}</div>`;
    }

    // Media attachments
    if (message.media && message.media.length > 0) {
        html += `<div class="embed-media-grid grid-${Math.min(message.media.length, 4)}">`;
        message.media.forEach(item => {
            if (item.type === 'image') {
                html += `
          <div class="embed-media-item" onclick="openImageModal('${item.data}', '${item.name}')">
            <img src="${item.data}" alt="${item.name}">
          </div>
        `;
            } else if (item.type === 'video') {
                html += `
          <div class="embed-media-item">
            <video src="${item.data}" controls></video>
          </div>
        `;
            }
        });
        html += `</div>`;
    }

    // Link embeds (show loading state first)
    if (message.links && message.links.length > 0) {
        if (message.linkMetadata && message.linkMetadata.length > 0) {
            // Show rich embeds
            message.linkMetadata.forEach(metadata => {
                html += createEmbedHTML(metadata);
            });
        } else {
            // Show loading state
            message.links.forEach(() => {
                html += `<div class="embed-loading"></div>`;
            });
        }
    }

    html += `</div>`; // Close message-content-wrapper

    messageGroup.innerHTML = html;
    container.appendChild(messageGroup);
    container.scrollTop = container.scrollHeight;
}

// Update history log
function updateHistoryLog() {
    const container = document.getElementById('historyContainer');
    const messageCount = document.getElementById('messageCount');

    if (currentFilter === 'sessions') {
        loadAllSessions();
        messageCount.textContent = "All Sessions";
        return;
    }

    messageCount.textContent = `${messages.length} message${messages.length !== 1 ? 's' : ''}`;

    if (messages.length === 0) {
        container.innerHTML = '<div class="history-empty"><p>No messages yet</p></div>';
        return;
    }    // Filter messages
    let filteredMessages = messages;
    if (currentFilter === 'text') {
        filteredMessages = messages.filter(m => m.text && m.media.length === 0 && m.links.length === 0);
    } else if (currentFilter === 'media') {
        filteredMessages = messages.filter(m => m.media.length > 0);
    } else if (currentFilter === 'links') {
        filteredMessages = messages.filter(m => m.links.length > 0);
    }

    if (filteredMessages.length === 0) {
        container.innerHTML = '<div class="history-empty"><p>No messages match this filter</p></div>';
        return;
    }

    container.innerHTML = filteredMessages.map(message => {
        let contentType = 'Text';
        if (message.media.length > 0) contentType = 'Media';
        if (message.links.length > 0) contentType = 'Link';

        let contentPreview = message.text || '';
        if (message.media.length > 0) {
            contentPreview = `📎 ${message.media.length} media file(s)`;
        }
        if (message.links.length > 0) {
            contentPreview = `🔗 ${message.links[0]}`;
        }

        return `
      <div class="history-item ${message.sender}">
        <div class="history-item-header">
          <span class="history-item-sender">${message.sender === 'user' ? '👤 You' : '🤖 Bot'}</span>
          <span class="history-item-time">${formatTime(message.timestamp)}</span>
        </div>
        <div class="history-item-content">${escapeHTML(contentPreview)}</div>
        <span class="history-item-type">${contentType}</span>
      </div>
    `;
    }).join('');
}

// Filter history
function filterHistory(filter) {
    currentFilter = filter;

    // Update active button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    updateHistoryLog();
}

// Clear chat
async function clearChat() {
    if (!confirm('Are you sure you want to clear this conversation and start a new one?')) return;

    await startNewConversation();
    updateHistoryLog();
}

// Export history
function exportHistory() {
    const dataStr = JSON.stringify(messages, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Image modal
function openImageModal(src, caption) {
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const modalCaption = document.getElementById('modalCaption');

    modal.style.display = 'block';
    modalImg.src = src;
    modalCaption.textContent = caption;
}

function closeModal() {
    document.getElementById('imageModal').style.display = 'none';
}

// Shirt Design Transfer Functions
let transferState = {
    source: null,      // Original upload
    croppedSource: null, // TRUE cropped image (base64)
    target: null,      // Shirt mockup
    step: 1
};

function openTransferModal() {
    document.getElementById('transferModal').style.display = 'block';
    resetWorkflow();
}

function closeTransferModal() {
    document.getElementById('transferModal').style.display = 'none';
}

function resetWorkflow() {
    transferState = { source: null, croppedSource: null, target: null, step: 1 };

    // Reset UI
    document.querySelectorAll('.transfer-step').forEach(s => s.classList.add('hidden'));
    document.getElementById('transferStep1').classList.remove('hidden');

    // Reset inputs
    document.getElementById('sourceInput').value = '';
    document.getElementById('targetInput').value = '';
    document.getElementById('sourcePreview').classList.add('hidden');
    document.getElementById('targetPreview').classList.add('hidden');
    document.getElementById('sourceZone').querySelector('span').classList.remove('hidden');
    document.getElementById('targetZone').querySelector('span').classList.remove('hidden');
    document.getElementById('transferResultContainer').classList.add('hidden');
}

function handleWorkflowUpload(event, type) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        transferState[type] = e.target.result;

        if (type === 'source') {
            document.getElementById('sourcePreview').src = e.target.result;
            document.getElementById('sourcePreview').classList.remove('hidden');
            document.getElementById('sourceZone').querySelector('span').classList.add('hidden');

            // Move to Step 2: Cropping
            document.getElementById('transferStep1').classList.add('hidden');
            document.getElementById('transferStep2').classList.remove('hidden');
            document.getElementById('cropImage').src = e.target.result;
            initDraggable('cropOverlay', 'cropCanvas');
        } else {
            document.getElementById('targetPreview').src = e.target.result;
            document.getElementById('targetPreview').classList.remove('hidden');
            document.getElementById('targetZone').querySelector('span').classList.add('hidden');

            // Move to Step 4: Placement
            document.getElementById('transferStep3').classList.add('hidden');
            document.getElementById('transferStep4').classList.remove('hidden');
            document.getElementById('editorTarget').src = e.target.result;
            document.getElementById('editorSource').src = transferState.croppedSource;
            initDraggable('draggableOverlay', 'editorCanvas');
        }
    };
    reader.readAsDataURL(file);
}

// TRUE CROPPING MECHANISM (Requirement Step 2)
function confirmSourceCrop() {
    const cropOverlay = document.getElementById('cropOverlay');
    const cropImg = document.getElementById('cropImage');

    const cropRect = cropImg.getBoundingClientRect();
    const overlayRect = cropOverlay.getBoundingClientRect();

    // Scaling ratios
    const scaleX = cropImg.naturalWidth / cropRect.width;
    const scaleY = cropImg.naturalHeight / cropRect.height;

    const actualX = (overlayRect.left - cropRect.left) * scaleX;
    const actualY = (overlayRect.top - cropRect.top) * scaleY;
    const actualW = overlayRect.width * scaleX;
    const actualH = overlayRect.height * scaleY;

    const canvas = document.createElement('canvas');
    canvas.width = actualW;
    canvas.height = actualH;
    const ctx = canvas.getContext('2d');

    // Draw only the cropped portion
    ctx.drawImage(
        cropImg,
        actualX, actualY, actualW, actualH,
        0, 0, actualW, actualH
    );

    // Save as THE ONLY source moving forward
    transferState.croppedSource = canvas.toDataURL('image/png');

    // Move to Step 3: Target Upload
    document.getElementById('transferStep2').classList.add('hidden');
    document.getElementById('transferStep3').classList.remove('hidden');
}

// Unified Draggable & Resizable Logic
function initDraggable(overlayId, canvasId) {
    const overlay = document.getElementById(overlayId);
    const handle = overlay.querySelector('.resize-handle');

    // Reset positions
    overlay.style.top = '50%';
    overlay.style.left = '50%';
    overlay.style.transform = 'translate(-50%, -50%)';
    overlay.style.width = '150px';
    overlay.style.height = '150px';

    let isDragging = false;
    let isResizing = false;
    let startX, startY, startWidth, startHeight, startLeft, startTop;

    overlay.onmousedown = (e) => {
        if (e.target === handle) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = overlay.offsetLeft;
        startTop = overlay.offsetTop;
        overlay.style.transform = 'none';
        overlay.style.left = startLeft + 'px';
        overlay.style.top = startTop + 'px';
        e.preventDefault();
    };

    handle.onmousedown = (e) => {
        isResizing = true;
        startX = e.clientX;
        startY = e.clientY;
        startWidth = overlay.offsetWidth;
        startHeight = overlay.offsetHeight;
        e.preventDefault();
        e.stopPropagation();
    };

    window.onmousemove = (e) => {
        if (!isDragging && !isResizing) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (isDragging) {
            overlay.style.left = (startLeft + dx) + 'px';
            overlay.style.top = (startTop + dy) + 'px';
        }
        if (isResizing) {
            overlay.style.width = Math.max(20, startWidth + dx) + 'px';
            overlay.style.height = Math.max(20, startHeight + dy) + 'px';
        }
    };

    window.onmouseup = () => {
        isDragging = false;
        isResizing = false;
    };
}

async function processDesignTransfer() {
    if (!transferState.croppedSource || !transferState.target) {
        alert('Please complete all steps: upload source, crop it, and upload target image.');
        return;
    }

    const btn = document.getElementById('processBtn');

    // Calculate absolute pixel coordinates for Target Placement (Requirement 2 & 3)
    const targetOverlay = document.getElementById('draggableOverlay');
    const targetImg = document.getElementById('editorTarget');
    const targetRect = targetImg.getBoundingClientRect();
    const targetOverlayRect = targetOverlay.getBoundingClientRect();

    // Scaling ratios (Requirement 2)
    const scaleTX = targetImg.naturalWidth / targetRect.width;
    const scaleTY = targetImg.naturalHeight / targetRect.height;

    const placement = {
        x: (targetOverlayRect.left - targetRect.left) * scaleTX,
        y: (targetOverlayRect.top - targetRect.top) * scaleTY,
        width: targetOverlayRect.width * scaleTX,
        height: targetOverlayRect.height * scaleTY
    };

    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Merging...';

    try {
        const response = await fetch(`${API_BASE_URL}/api/transfer-design`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                source_image: transferState.croppedSource, // Only send cropped
                target_image: transferState.target,
                placement: placement,
                source_crop: null // Already chopped in frontend
            })
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('transferStep4').classList.add('hidden');
            document.getElementById('transferResultContainer').classList.remove('hidden');

            document.getElementById('transferResult').src = data.result;
            document.getElementById('downloadResult').href = data.result;

            // Scroll to result
            document.getElementById('transferResultContainer').scrollIntoView({ behavior: 'smooth' });
        } else {
            alert('Error: ' + data.error);
        }
    } catch (e) {
        console.error('Transfer failed:', e);
        alert('Failed to connect to the server.');
    } finally {
        btn.disabled = false;
        btn.textContent = originalText;
    }
}

// Utility functions
function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// LocalStorage functions
function saveMessages() {
    try {
        localStorage.setItem('chatMessages', JSON.stringify(messages));
        localStorage.setItem('linkMetadataCache', JSON.stringify(linkMetadataCache));
    } catch (e) {
        console.error('Failed to save messages:', e);
    }
}

function loadMessages() {
    try {
        const saved = localStorage.getItem('chatMessages');
        const cachedMetadata = localStorage.getItem('linkMetadataCache');

        if (saved) {
            messages = JSON.parse(saved);
            messages.forEach(msg => displayMessage(msg));
        }

        if (cachedMetadata) {
            linkMetadataCache = JSON.parse(cachedMetadata);
        }
    } catch (e) {
        console.error('Failed to load messages:', e);
    }
}
