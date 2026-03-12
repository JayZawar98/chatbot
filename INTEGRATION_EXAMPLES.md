# 🎯 Integration Examples

This guide shows **real-world examples** of how to integrate the chatbot into different types of applications.

## Example 1: Analytics Dashboard (Included Demo)

**Location:** `demos/analytics-dashboard/`

**Use Case:** Data analytics platform where users need help understanding metrics

```jsx
import { Chatbot } from '../../src/index.js'

function AnalyticsDashboard() {
  const [currentPage, setCurrentPage] = useState('overview')
  const [selectedMetric, setSelectedMetric] = useState(null)
  
  const chatbotConfig = {
    apiEndpoint: '/api/chat',
    theme: 'dark',
    mode: 'floating',
    position: 'bottom-right',
    projectContext: 'analytics-dashboard',
    welcomeMessage: '👋 Hi! I can help you analyze your data.',
    contextData: {
      currentPage,
      selectedMetric,
      userRole: 'admin'
    }
  }
  
  return (
    <div>
      {/* Your dashboard UI */}
      <Chatbot config={chatbotConfig} />
    </div>
  )
}
```

**Context Updates:**
- When user changes pages → chatbot knows the current page
- When user selects a metric → chatbot can discuss that specific metric
- When user filters data → chatbot has access to filter context

## Example 2: E-commerce Store

**Use Case:** Online store where customers need product help and recommendations

```jsx
import { Chatbot } from './chatbot-module'

function EcommerceStore() {
  const [cart, setCart] = useState([])
  const [currentProduct, setCurrentProduct] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  
  const chatbotConfig = {
    apiEndpoint: '/api/chat',
    theme: 'light',
    mode: 'floating',
    position: 'bottom-right',
    projectContext: 'ecommerce',
    welcomeMessage: '🛍️ Hi! Looking for something? I can help you find products!',
    primaryColor: '#10b981',
    secondaryColor: '#059669',
    contextData: {
      cartItems: cart.length,
      currentProduct: currentProduct?.name,
      searchQuery,
      userPreferences: {
        category: 'electronics',
        priceRange: '$100-$500'
      }
    }
  }
  
  return (
    <div>
      <ProductGrid />
      <ShoppingCart items={cart} />
      <Chatbot config={chatbotConfig} />
    </div>
  )
}
```

**What the chatbot can do:**
- Recommend products based on cart contents
- Answer questions about specific products
- Help with size/color selection
- Track order status
- Handle returns and refunds

## Example 3: Documentation Website

**Use Case:** Technical documentation where users need help finding information

```jsx
import { Chatbot } from './chatbot-module'

function DocumentationSite() {
  const [currentDoc, setCurrentDoc] = useState(null)
  const [searchHistory, setSearchHistory] = useState([])
  
  const chatbotConfig = {
    apiEndpoint: '/api/chat',
    theme: 'auto', // Matches system theme
    mode: 'inline', // Embedded in sidebar
    projectContext: 'documentation',
    welcomeMessage: '📚 Need help? Ask me about our documentation!',
    enableMarkdown: true,
    contextData: {
      currentDoc: currentDoc?.title,
      section: currentDoc?.section,
      recentSearches: searchHistory
    }
  }
  
  return (
    <div className="docs-layout">
      <aside className="sidebar">
        <Navigation />
        <div style={{ height: '400px', marginTop: '2rem' }}>
          <Chatbot config={chatbotConfig} />
        </div>
      </aside>
      <main>
        <DocumentContent doc={currentDoc} />
      </main>
    </div>
  )
}
```

**What the chatbot can do:**
- Search documentation
- Explain code examples
- Suggest related articles
- Answer "how-to" questions
- Provide quick links

## Example 4: Customer Support Portal

**Use Case:** Support portal where users need help with their accounts

```jsx
import { Chatbot, useChatbot } from './chatbot-module'

function SupportPortal() {
  const user = useAuth()
  const [ticket, setTicket] = useState(null)
  
  const chatbot = useChatbot({
    apiEndpoint: '/api/support-chat',
    theme: 'light',
    mode: 'fullscreen', // Takes over the screen
    projectContext: 'support',
    welcomeMessage: `Hi ${user.name}! How can I help you today?`,
    storageMode: 'server', // Save chat history on server
    contextData: {
      userId: user.id,
      accountType: user.plan,
      openTickets: user.tickets.length,
      currentTicket: ticket?.id
    }
  })
  
  // Custom event handlers
  useEffect(() => {
    chatbot.on('message', (msg) => {
      // Track user questions for analytics
      analytics.track('support_question', { question: msg.content })
    })
    
    chatbot.on('response', (msg) => {
      // Check if issue is resolved
      if (msg.content.includes('resolved')) {
        showSatisfactionSurvey()
      }
    })
  }, [])
  
  return (
    <div>
      <button onClick={chatbot.show}>
        Get Support
      </button>
    </div>
  )
}
```

**What the chatbot can do:**
- Access user account information
- Check ticket status
- Escalate to human agent
- Provide account-specific help
- Track conversation history

## Example 5: SaaS Dashboard

**Use Case:** SaaS application with complex features

```jsx
import { Chatbot } from './chatbot-module'

function SaaSDashboard() {
  const { workspace, projects, team } = useWorkspace()
  const [activeFeature, setActiveFeature] = useState(null)
  
  const chatbotConfig = {
    apiEndpoint: '/api/chat',
    theme: 'dark',
    mode: 'floating',
    position: 'bottom-right',
    projectContext: 'saas-dashboard',
    welcomeMessage: '🚀 Need help navigating the platform?',
    streamResponses: true, // Enable streaming for better UX
    contextData: {
      workspace: workspace.name,
      projectCount: projects.length,
      teamSize: team.length,
      activeFeature,
      userRole: workspace.role,
      subscription: workspace.plan
    }
  }
  
  return (
    <div>
      <Sidebar />
      <MainContent />
      <Chatbot config={chatbotConfig} />
    </div>
  )
}
```

**What the chatbot can do:**
- Explain features
- Help with onboarding
- Suggest workflows
- Answer billing questions
- Provide keyboard shortcuts

## Example 6: Educational Platform

**Use Case:** Learning platform where students need help

```jsx
import { Chatbot } from './chatbot-module'

function LearningPlatform() {
  const [currentCourse, setCurrentCourse] = useState(null)
  const [currentLesson, setCurrentLesson] = useState(null)
  const [progress, setProgress] = useState(0)
  
  const chatbotConfig = {
    apiEndpoint: '/api/tutor-chat',
    theme: 'light',
    mode: 'inline',
    projectContext: 'education',
    welcomeMessage: '🎓 Hi! I\'m your AI tutor. Ask me anything!',
    primaryColor: '#3b82f6',
    secondaryColor: '#2563eb',
    contextData: {
      course: currentCourse?.title,
      lesson: currentLesson?.title,
      progress,
      difficulty: currentLesson?.difficulty,
      completedLessons: progress * currentCourse?.totalLessons
    }
  }
  
  return (
    <div className="learning-layout">
      <div className="video-player">
        <VideoPlayer lesson={currentLesson} />
      </div>
      <div className="chat-sidebar">
        <Chatbot config={chatbotConfig} />
      </div>
    </div>
  )
}
```

**What the chatbot can do:**
- Answer questions about the lesson
- Provide additional examples
- Quiz the student
- Suggest related topics
- Track learning progress

## Example 7: Admin Panel

**Use Case:** Admin panel with complex operations

```jsx
import { useChatbot } from './chatbot-module'

function AdminPanel() {
  const chatbot = useChatbot({
    apiEndpoint: '/api/admin-chat',
    theme: 'dark',
    mode: 'floating',
    projectContext: 'admin',
    welcomeMessage: '⚙️ Admin Assistant ready. How can I help?',
    requireAuth: true,
    contextData: {
      permissions: ['users', 'billing', 'settings'],
      recentActions: getRecentActions(),
      systemHealth: getSystemHealth()
    }
  })
  
  // Programmatic control
  const handleBulkAction = async (action) => {
    // Ask chatbot for confirmation
    chatbot.sendMessage(`I want to ${action}. Is this safe?`)
    
    chatbot.once('response', (msg) => {
      if (msg.content.includes('safe')) {
        executeBulkAction(action)
      }
    })
  }
  
  return (
    <div>
      <AdminDashboard />
      {/* Chatbot controlled programmatically */}
    </div>
  )
}
```

**What the chatbot can do:**
- Confirm dangerous operations
- Provide command syntax
- Explain system metrics
- Suggest optimizations
- Help with troubleshooting

## Example 8: Mobile App (React Native)

**Use Case:** Mobile app with chatbot support

```jsx
import { useChatbot } from './chatbot-module'
import { View, TouchableOpacity, Text } from 'react-native'

function MobileApp() {
  const chatbot = useChatbot({
    apiEndpoint: 'https://api.myapp.com/chat',
    theme: 'auto',
    mode: 'fullscreen', // Better for mobile
    projectContext: 'mobile-app',
    contextData: {
      platform: Platform.OS,
      appVersion: '1.0.0',
      deviceInfo: getDeviceInfo()
    }
  })
  
  return (
    <View>
      <TouchableOpacity onPress={chatbot.show}>
        <Text>Get Help</Text>
      </TouchableOpacity>
      
      {/* Custom mobile-optimized chat UI */}
      {chatbot.isOpen && (
        <MobileChatWindow
          messages={chatbot.messages}
          onSend={chatbot.sendMessage}
          onClose={chatbot.hide}
        />
      )}
    </View>
  )
}
```

## Example 9: Multi-Language Support

**Use Case:** International app with multiple languages

```jsx
import { Chatbot } from './chatbot-module'
import { useTranslation } from 'react-i18next'

function InternationalApp() {
  const { t, i18n } = useTranslation()
  
  const chatbotConfig = {
    apiEndpoint: '/api/chat',
    theme: 'light',
    mode: 'floating',
    projectContext: 'international',
    welcomeMessage: t('chatbot.welcome'),
    placeholder: t('chatbot.placeholder'),
    contextData: {
      language: i18n.language,
      region: getUserRegion(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  }
  
  return (
    <div>
      <LanguageSelector />
      <MainContent />
      <Chatbot config={chatbotConfig} />
    </div>
  )
}
```

## Example 10: Advanced - Custom UI

**Use Case:** Need complete control over UI

```jsx
import { useChatbot } from './chatbot-module'

function CustomChatUI() {
  const chatbot = useChatbot({
    apiEndpoint: '/api/chat',
    projectContext: 'custom-ui'
  })
  
  return (
    <div className="my-custom-chat">
      <div className="messages">
        {chatbot.messages.map(msg => (
          <MyCustomMessageBubble key={msg.id} message={msg} />
        ))}
      </div>
      
      <MyCustomInputBox
        onSend={chatbot.sendMessage}
        disabled={chatbot.isProcessing}
      />
      
      {chatbot.error && (
        <MyCustomErrorAlert error={chatbot.error} />
      )}
    </div>
  )
}
```

## Common Patterns

### Pattern 1: Context Updates on Route Change

```jsx
import { useLocation } from 'react-router-dom'

function App() {
  const location = useLocation()
  const chatbot = useChatbot({...})
  
  useEffect(() => {
    chatbot.setContext({
      currentRoute: location.pathname,
      timestamp: Date.now()
    })
  }, [location])
  
  return <Routes>...</Routes>
}
```

### Pattern 2: Conditional Chatbot Display

```jsx
function App() {
  const user = useAuth()
  
  // Only show chatbot to logged-in users
  if (!user) return <LoginPage />
  
  return (
    <div>
      <Dashboard />
      <Chatbot config={{
        contextData: { userId: user.id }
      }} />
    </div>
  )
}
```

### Pattern 3: Multiple Chatbots

```jsx
function App() {
  return (
    <div>
      {/* Sales chatbot */}
      <Chatbot config={{
        apiEndpoint: '/api/sales-chat',
        projectContext: 'sales',
        position: 'bottom-right'
      }} />
      
      {/* Support chatbot */}
      <Chatbot config={{
        apiEndpoint: '/api/support-chat',
        projectContext: 'support',
        position: 'bottom-left'
      }} />
    </div>
  )
}
```

### Pattern 4: Event-Driven Actions

```jsx
function App() {
  const chatbot = useChatbot({...})
  
  useEffect(() => {
    chatbot.on('response', (msg) => {
      // If bot suggests a product, navigate to it
      if (msg.metadata?.productId) {
        navigate(`/products/${msg.metadata.productId}`)
      }
      
      // If bot creates a ticket, show confirmation
      if (msg.metadata?.ticketCreated) {
        showNotification('Ticket created successfully!')
      }
    })
  }, [])
  
  return <App />
}
```

## Best Practices

### ✅ DO:
- Update context when app state changes
- Use appropriate storage mode for your use case
- Handle errors gracefully
- Provide clear welcome messages
- Use streaming for better UX
- Sanitize sensitive data before sending

### ❌ DON'T:
- Send passwords or tokens in context
- Update context too frequently (debounce)
- Ignore error events
- Hardcode API endpoints
- Block UI while waiting for responses

## Testing Your Integration

```jsx
// Test 1: Basic integration
<Chatbot config={{ apiEndpoint: '/api/chat' }} />

// Test 2: Context updates
const chatbot = useChatbot({...})
chatbot.setContext({ test: 'value' })
console.log(chatbot.getContext()) // Should include 'test'

// Test 3: Event handlers
chatbot.on('message', (msg) => {
  console.log('Message sent:', msg)
})

// Test 4: Programmatic control
chatbot.sendMessage('Hello!')
chatbot.clearHistory()
```

---

**These examples show the chatbot's flexibility across different use cases!**

Choose the pattern that fits your application and customize as needed.
