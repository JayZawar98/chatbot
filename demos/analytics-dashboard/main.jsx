import React from 'react'
import ReactDOM from 'react-dom/client'
import { Chatbot } from '../../src/index.js'
import './demo.css'

/**
 * Analytics Dashboard Demo
 * Shows how to integrate the chatbot into a dashboard application
 */

function AnalyticsDashboard() {
    const [currentPage, setCurrentPage] = React.useState('overview')
    const [selectedMetric, setSelectedMetric] = React.useState(null)

    // Configure chatbot for analytics context
    const chatbotConfig = {
        apiEndpoint: '/api/chat',
        apiAdapter: 'rest',
        theme: 'dark',
        mode: 'floating',
        position: 'bottom-right',
        projectContext: 'analytics-dashboard',
        welcomeMessage: '👋 Hi! I can help you analyze your data and answer questions about your metrics.',
        enableHistory: true,
        storageMode: 'localStorage',
        contextData: {
            currentPage,
            selectedMetric,
            userRole: 'admin'
        }
    }

    // Update chatbot context when page changes
    const chatbotRef = React.useRef(null)

    React.useEffect(() => {
        // Context will be automatically updated via config
    }, [currentPage, selectedMetric])

    return (
        <div className="demo-app analytics-dashboard">
            {/* Header */}
            <header className="demo-header">
                <h1>📊 Analytics Dashboard</h1>
                <div className="demo-nav">
                    <button
                        className={currentPage === 'overview' ? 'active' : ''}
                        onClick={() => setCurrentPage('overview')}
                    >
                        Overview
                    </button>
                    <button
                        className={currentPage === 'reports' ? 'active' : ''}
                        onClick={() => setCurrentPage('reports')}
                    >
                        Reports
                    </button>
                    <button
                        className={currentPage === 'settings' ? 'active' : ''}
                        onClick={() => setCurrentPage('settings')}
                    >
                        Settings
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="demo-main">
                <div className="metrics-grid">
                    <MetricCard
                        title="Total Revenue"
                        value="$124,592"
                        change="+12.5%"
                        onClick={() => setSelectedMetric('revenue')}
                        selected={selectedMetric === 'revenue'}
                    />
                    <MetricCard
                        title="Active Users"
                        value="8,492"
                        change="+8.2%"
                        onClick={() => setSelectedMetric('users')}
                        selected={selectedMetric === 'users'}
                    />
                    <MetricCard
                        title="Conversion Rate"
                        value="3.24%"
                        change="+0.8%"
                        onClick={() => setSelectedMetric('conversion')}
                        selected={selectedMetric === 'conversion'}
                    />
                    <MetricCard
                        title="Avg. Session"
                        value="4m 32s"
                        change="-2.1%"
                        onClick={() => setSelectedMetric('session')}
                        selected={selectedMetric === 'session'}
                    />
                </div>

                <div className="demo-info">
                    <h2>💡 Try the AI Assistant</h2>
                    <p>Click the chat button in the bottom-right corner to:</p>
                    <ul>
                        <li>Ask questions about your metrics</li>
                        <li>Get insights on data trends</li>
                        <li>Request custom reports</li>
                        <li>Learn how to use features</li>
                    </ul>
                    <p className="demo-context">
                        <strong>Current Context:</strong> {currentPage} page
                        {selectedMetric && ` • Viewing ${selectedMetric} metric`}
                    </p>
                </div>
            </main>

            {/* Chatbot */}
            <Chatbot config={chatbotConfig} />
        </div>
    )
}

function MetricCard({ title, value, change, onClick, selected }) {
    const isPositive = change.startsWith('+')

    return (
        <div
            className={`metric-card ${selected ? 'selected' : ''}`}
            onClick={onClick}
        >
            <h3>{title}</h3>
            <div className="metric-value">{value}</div>
            <div className={`metric-change ${isPositive ? 'positive' : 'negative'}`}>
                {change}
            </div>
        </div>
    )
}

// Mount app
ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <AnalyticsDashboard />
    </React.StrictMode>
)
