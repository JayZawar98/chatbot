# 🚀 Quick Start Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the mock backend (optional):**
   ```bash
   cd backend
   pip install -r requirements.txt
   python server.py
   ```
   The backend will run on `http://localhost:8000`

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` to see the demo landing page

4. **View the Analytics Dashboard demo:**
   ```bash
   npm run demo:analytics
   ```
   Or navigate to `http://localhost:3000/demos/analytics-dashboard/`

## Integration Examples

### React Integration

```jsx
import { Chatbot } from './chatbot-module'

function MyApp() {
  const config = {
    apiEndpoint: '/api/chat',
    theme: 'dark',
    mode: 'floating',
    projectContext: 'my-app'
  }
  
  return (
    <div>
      <h1>My Application</h1>
      <Chatbot config={config} />
    </div>
  )
}
```

### Vanilla JavaScript Integration

```html
<!DOCTYPE html>
<html>
<head>
  <title>My App</title>
</head>
<body>
  <div id="app">
    <h1>My Application</h1>
  </div>
  
  <div id="chatbot"></div>
  
  <script type="module">
    import { Chatbot } from './chatbot-module/index.js'
    
    const config = {
      apiEndpoint: '/api/chat',
      theme: 'light',
      mode: 'floating'
    }
    
    // Mount chatbot
    const chatbot = new Chatbot(config)
    chatbot.mount('#chatbot')
  </script>
</body>
</html>
```

### Dynamic Context Updates

```jsx
import { useChatbot } from './chatbot-module'

function Dashboard() {
  const chatbot = useChatbot({
    apiEndpoint: '/api/chat',
    projectContext: 'dashboard'
  })
  
  const [currentPage, setCurrentPage] = useState('home')
  
  // Update context when page changes
  useEffect(() => {
    chatbot.setContext({
      currentPage,
      timestamp: Date.now()
    })
  }, [currentPage])
  
  return (
    <div>
      {/* Your app content */}
    </div>
  )
}
```

## Configuration Options

See `README.md` for full configuration documentation.

## Backend Integration

### REST API

Your backend should implement this endpoint:

```
POST /api/chat
Content-Type: application/json

{
  "message": "User message",
  "context": {
    "projectContext": "my-app",
    "currentPage": "/dashboard",
    "userRole": "admin"
  },
  "history": [...]
}

Response:
{
  "response": "AI response",
  "metadata": {}
}
```

### Streaming API

For streaming responses, return Server-Sent Events:

```
POST /api/chat
Content-Type: application/json

{
  "message": "User message",
  "stream": true,
  ...
}

Response (text/event-stream):
data: {"type": "chunk", "content": "Hello "}
data: {"type": "chunk", "content": "world!"}
data: {"type": "end"}
```

## Next Steps

1. Customize the chatbot appearance by modifying the CSS
2. Integrate with your actual AI backend
3. Add custom event handlers
4. Implement authentication if needed
5. Deploy to production

## Support

For issues or questions, check the README.md or create an issue in the repository.
