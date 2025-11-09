# Setup Guide

## Quick Setup

1. **Install Dependencies:**
   ```bash
   npm run install-all
   ```

2. **Configure Jira Credentials:**
   - Copy `server/env.example` to `server/.env`
   - Edit `server/.env` with your Jira details:
     ```
     JIRA_BASE_URL=https://your-domain.atlassian.net
     JIRA_EMAIL=your-email@example.com
     JIRA_API_TOKEN=your-api-token
     ```

3. **Start the Application:**
   ```bash
   # Option 1: Use the batch file (Windows)
   start.bat
   
   # Option 2: Use PowerShell script
   .\start.ps1
   
   # Option 3: Manual start
   npm run dev
   ```

## Getting Jira API Token

1. Go to [Atlassian Account Settings](https://id.atlassian.com/manage-profile/security/api-tokens)
2. Click "Create API token"
3. Give it a name (e.g., "Jira Scheduler")
4. Copy the generated token
5. Use this token in your `.env` file

## Testing the Application

1. Open http://localhost:3000 in your browser
2. Enter some text like "Fix login button not working"
3. Select "Bug Report" format type
4. Click "Format for Jira"
5. Review the formatted data
6. Click "Create in Jira" to create the issue

## Troubleshooting

- **Backend not starting**: Check if port 5000 is available
- **Frontend not starting**: Check if port 3000 is available
- **Jira API errors**: Verify your credentials in `.env` file
- **CORS issues**: Make sure backend is running on port 5000

