# 💬 Simple Chat Application

A clean, two-panel chat interface with history logging and media support.

## ✨ Features

### Chat Panel (Left)
- ✅ **Send text messages** - Type and send messages
- ✅ **Attach images** - Upload and display images
- ✅ **Attach videos** - Upload and play videos
- ✅ **Auto-detect links** - URLs are automatically detected and displayed as clickable previews
- ✅ **Bot responses** - Automatic mock responses (no LLM required)
- ✅ **Message timestamps** - Shows when each message was sent
- ✅ **Clear chat** - Remove all messages

### History Log Panel (Right)
- ✅ **Full message history** - See all messages in chronological order
- ✅ **Filter by type** - Filter by All, Text, Media, or Links
- ✅ **Message count** - Track total number of messages
- ✅ **Export history** - Download chat history as JSON
- ✅ **Persistent storage** - Messages saved to localStorage

### Media Features
- ✅ **Image preview** - Click images to view full-size
- ✅ **Video playback** - Inline video player with controls
- ✅ **Multiple attachments** - Send multiple files at once
- ✅ **Preview before sending** - See attachments before sending
- ✅ **Remove attachments** - Delete attachments before sending

### Link Features
- ✅ **Auto-detection** - URLs automatically detected in messages
- ✅ **Link previews** - Visual preview cards for links
- ✅ **Click to open** - Open links in new tab

## 🚀 How to Use

### Access the Chat
1. Open your browser
2. Go to: **http://localhost:3000**
3. You'll be redirected to the simple chat interface

Or directly: **http://localhost:3000/simple-chat.html**

### Send a Text Message
1. Type your message in the input box
2. Press Enter or click the send button
3. Bot will respond automatically

### Send Media
1. Click the attachment button (📎)
2. Select image(s) or video(s)
3. Preview appears above input
4. Add a message (optional)
5. Click send

### Send Links
1. Type or paste a URL in your message
2. URL will be auto-detected
3. Link preview card will appear in the message

### Filter History
1. Look at the History Log panel (right side)
2. Click filter buttons: All, Text, Media, Links
3. History updates to show only matching messages

### Export History
1. Click "Export" button in History panel
2. JSON file downloads with all messages
3. File named: `chat-history-YYYY-MM-DD.json`

## 🎨 Features Breakdown

### Two-Panel Layout
```
┌─────────────────────┬──────────────┐
│                     │              │
│   Chat Panel        │   History    │
│   (Main Chat)       │   Log Panel  │
│                     │              │
│   - Messages        │   - All msgs │
│   - Input box       │   - Filters  │
│   - Attachments     │   - Export   │
│                     │              │
└─────────────────────┴──────────────┘
```

### Message Types

**1. Text Messages**
- Plain text
- Timestamps
- User/Bot avatars

**2. Media Messages**
- Images (JPG, PNG, GIF, etc.)
- Videos (MP4, WebM, etc.)
- Click to enlarge (images)
- Inline playback (videos)

**3. Link Messages**
- Auto-detected URLs
- Preview cards
- Click to open in new tab

**4. Combined Messages**
- Text + Media
- Text + Links
- Media + Links
- All three together

## 💾 Data Persistence

All messages are automatically saved to browser's localStorage:
- Messages persist across page refreshes
- No server required
- Clear chat to delete all data

## 🎯 No LLM Required

The chat works completely offline:
- Mock bot responses
- Context-aware replies (based on message content)
- No API calls needed
- Perfect for testing and demos

## 🔧 Customization

### Change Bot Responses
Edit `simple-chat.js`, find the `sendBotResponse` function:

```javascript
const responses = [
  "Your custom response 1",
  "Your custom response 2",
  // Add more...
];
```

### Change Colors
Edit `simple-chat.css`, modify CSS variables:

```css
/* Change gradient background */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

/* Change panel colors */
.chat-panel { background: #1f2937; }
.history-panel { background: #111827; }
```

### Change Layout
In `simple-chat.css`, modify grid layout:

```css
.app-container {
  grid-template-columns: 1fr 400px; /* Chat | History */
}
```

## 📱 Responsive Design

- Desktop: Two-panel layout
- Tablet/Mobile: Single panel (chat only)
- Breakpoint: 1024px

## 🎨 Design Features

- **Glassmorphism** effects
- **Gradient backgrounds**
- **Smooth animations** (slide-in, fade)
- **Hover effects** on interactive elements
- **Modern typography** (Inter font)
- **Dark theme** optimized for readability

## 🔒 Privacy

- All data stored locally in browser
- No external API calls
- No tracking or analytics
- Export your data anytime

## 📊 Technical Details

**Technologies:**
- Pure HTML, CSS, JavaScript
- No frameworks required
- No build process needed
- Works in any modern browser

**Browser Support:**
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

**File Structure:**
```
simple-chat.html    # Main HTML
simple-chat.css     # Styles
simple-chat.js      # Functionality
```

## 🎯 Use Cases

- **Testing chat UIs** - No backend needed
- **Prototyping** - Quick chat interface
- **Demos** - Show chat functionality
- **Learning** - Study chat implementation
- **Offline chat** - Works without internet

## 🚀 Next Steps

1. **Add real LLM** - Connect to OpenAI, Anthropic, etc.
2. **Add authentication** - User login system
3. **Add rooms** - Multiple chat rooms
4. **Add search** - Search message history
5. **Add reactions** - Emoji reactions to messages

## 💡 Tips

- Press **Shift+Enter** for new line in message
- Press **Enter** to send message
- Click **images** to view full-size
- **Drag & drop** files to attach (coming soon)
- Use **filters** to find specific message types

---

**Enjoy your simple chat application!** 🎉

Open **http://localhost:3000** to start chatting!
