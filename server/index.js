const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Jira configuration
const JIRA_BASE_URL = process.env.JIRA_BASE_URL || 'https://your-domain.atlassian.net';
const JIRA_EMAIL = process.env.JIRA_EMAIL;
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN;
const JIRA_USERNAME = process.env.JIRA_USERNAME;
const JIRA_PASSWORD = process.env.JIRA_PASSWORD;

// Create Jira API client - try API v2 first for older Jira instances
const jiraClient = axios.create({
  baseURL: `${JIRA_BASE_URL}/rest/api/2`,
  auth: {
    username: JIRA_USERNAME || JIRA_EMAIL,
    password: JIRA_PASSWORD || JIRA_API_TOKEN
  },
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 second timeout
});

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Jira Scheduler API is running' });
});

// Get Jira projects
app.get('/api/projects', async (req, res) => {
  try {
    console.log('Attempting to fetch projects from:', `${JIRA_BASE_URL}/rest/api/3/project`);
    console.log('Using credentials:', { username: JIRA_USERNAME || JIRA_EMAIL, password: '***' });
    
    const response = await jiraClient.get('/project');
    console.log('Successfully fetched projects:', response.data.length, 'projects');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching projects:');
    console.error('Status:', error.response?.status);
    console.error('Status Text:', error.response?.statusText);
    console.error('Error Data:', error.response?.data);
    console.error('Full Error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch projects',
      details: error.response?.data || error.message,
      status: error.response?.status
    });
  }
});

// Get issue types for a project
app.get('/api/projects/:projectKey/issuetypes', async (req, res) => {
  try {
    const { projectKey } = req.params;
    const response = await jiraClient.get(`/project/${projectKey}`);
    res.json(response.data.issueTypes);
  } catch (error) {
    console.error('Error fetching issue types:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch issue types' });
  }
});

// Create Jira issue
app.post('/api/issues', async (req, res) => {
  try {
    const { projectKey, issueType, summary, description, priority } = req.body;
    
    const issueData = {
      fields: {
        project: { key: projectKey },
        issuetype: { name: issueType },
        summary: summary,
        description: description || '',
        priority: priority ? { name: priority } : undefined
      }
    };

    console.log('Creating issue with data:', JSON.stringify(issueData, null, 2));
    const response = await jiraClient.post('/issue', issueData);
    console.log('Issue created successfully:', response.data);
    
    res.json({
      success: true,
      issueKey: response.data.key,
      issueUrl: `${JIRA_BASE_URL}/browse/${response.data.key}`,
      data: response.data
    });
  } catch (error) {
    console.error('Error creating issue:');
    console.error('Status:', error.response?.status);
    console.error('Error Data:', error.response?.data);
    console.error('Full Error:', error.message);
    
    res.status(500).json({ 
      error: 'Failed to create issue',
      details: error.response?.data || error.message,
      status: error.response?.status
    });
  }
});

// Log work to existing Jira issue
app.post('/api/issues/:issueKey/worklog', async (req, res) => {
  try {
    const { issueKey } = req.params;
    const { timeSpent, started, comment } = req.body;
    
    const workLogData = {
      timeSpent: timeSpent,
      started: started,
      comment: comment
    };

    console.log('Logging work to issue:', issueKey);
    console.log('Work log data:', JSON.stringify(workLogData, null, 2));
    
    const response = await jiraClient.post(`/issue/${issueKey}/worklog`, workLogData);
    console.log('Work logged successfully:', response.data);
    
    res.json({
      success: true,
      workLogId: response.data.id,
      message: 'Work logged successfully'
    });
  } catch (error) {
    console.error('Error logging work:');
    console.error('Status:', error.response?.status);
    console.error('Error Data:', error.response?.data);
    console.error('Full Error:', error.message);
    
    res.status(500).json({ 
      error: 'Failed to log work',
      details: error.response?.data || error.message,
      status: error.response?.status
    });
  }
});

// Format input data for Jira
app.post('/api/format', (req, res) => {
  try {
    const { input, formatType } = req.body;
    
    let formattedData = {};
    
    switch (formatType) {
      case 'task':
        formattedData = {
          projectKey: 'PMDE',
          issueType: 'Task',
          summary: input.title || input.summary || 'New Task',
          description: input.description || input.details || '',
          priority: input.priority || 'Medium'
        };
        break;
      case 'bug':
        formattedData = {
          projectKey: 'PMDE',
          issueType: 'Bug',
          summary: input.title || input.summary || 'Bug Report',
          description: `**Steps to Reproduce:**\n${input.steps || 'N/A'}\n\n**Expected Result:**\n${input.expected || 'N/A'}\n\n**Actual Result:**\n${input.actual || 'N/A'}`,
          priority: input.priority || 'High'
        };
        break;
      case 'story':
        formattedData = {
          projectKey: 'PMDE',
          issueType: 'Story',
          summary: input.title || input.summary || 'User Story',
          description: `**As a** ${input.asA || 'user'}\n**I want** ${input.iWant || 'functionality'}\n**So that** ${input.soThat || 'I can achieve a goal'}`,
          priority: input.priority || 'Medium'
        };
        break;
      default:
        formattedData = {
          projectKey: 'PMDE',
          issueType: 'Task',
          summary: input,
          description: '',
          priority: 'Medium'
        };
    }
    
    res.json({ formattedData });
  } catch (error) {
    console.error('Error formatting data:', error);
    res.status(500).json({ error: 'Failed to format data' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});
