# Jira Scheduler

A modern web application that transforms your input into properly formatted Jira issues with a beautiful, intuitive UI.

## Features

- 🎨 **Modern UI**: Clean, responsive design with Material-UI components
- 🔄 **Smart Formatting**: Automatically formats input into different Jira issue types
- 🚀 **One-Click Creation**: Direct integration with Jira API
- 📱 **Responsive Design**: Works perfectly on desktop and mobile
- 🎯 **Multiple Issue Types**: Support for Tasks, Bug Reports, and User Stories

## Quick Start

### Prerequisites

- Node.js (v14 or higher)
- A Jira account with API access
- Jira API token

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd JiraScheduler
   npm run install-all
   ```

2. **Configure Jira credentials:**
   ```bash
   cd server
   cp env.example .env
   ```
   
   Edit `.env` file with your Jira credentials:
   ```
   JIRA_BASE_URL=https://your-domain.atlassian.net
   JIRA_EMAIL=your-email@example.com
   JIRA_API_TOKEN=your-api-token
   ```

3. **Start the application:**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately:
   npm run server  # Backend on port 5000
   npm run client  # Frontend on port 3000
   ```

## Usage

1. **Enter your content** in the text area
2. **Select format type** (Task, Bug Report, or User Story)
3. **Click "Format for Jira"** to see the formatted issue
4. **Review the formatted data** and click "Create in Jira" to create the issue

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/projects` - Get Jira projects
- `POST /api/format` - Format input data
- `POST /api/issues` - Create Jira issue

## Technology Stack

- **Frontend**: React 18, TypeScript, Material-UI
- **Backend**: Node.js, Express.js
- **Styling**: Material-UI with custom theme
- **HTTP Client**: Axios

## Development

```bash
# Install all dependencies
npm run install-all

# Start development servers
npm run dev

# Build for production
npm run build
```

## License

MIT License

