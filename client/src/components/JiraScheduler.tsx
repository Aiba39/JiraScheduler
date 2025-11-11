import React, { useState } from 'react';
import {
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Chip,
  Divider,
} from '@mui/material';
import {
  Send as SendIcon,
  FormatListBulleted as FormatIcon,
  BugReport as BugIcon,
  Article as StoryIcon,
  Assignment as TaskIcon,
} from '@mui/icons-material';
import axios from 'axios';

interface FormattedData {
  projectKey: string;
  issueType: string;
  summary: string;
  description: string;
  priority: string;
}

const JiraScheduler: React.FC = () => {
  const [input, setInput] = useState('');
  const [formatType, setFormatType] = useState('task');
  const [formattedData, setFormattedData] = useState<FormattedData | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const formatTypes = [
    { value: 'task', label: 'Task', icon: <TaskIcon /> },
    { value: 'bug', label: 'Bug Report', icon: <BugIcon /> },
    { value: 'story', label: 'User Story', icon: <StoryIcon /> },
  ];

  const handleFormat = async () => {
    if (!input.trim()) {
      setError('Please enter some input text');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await axios.post('http://localhost:5000/api/format', {
        input: input.trim(),
        formatType,
      });

      setFormattedData(response.data.formattedData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to format data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIssue = async () => {
    if (!formattedData) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5000/api/issues', formattedData);
      
      setSuccess(
        `Issue created successfully! Key: ${response.data.issueKey}. ` +
        `View it here: ${response.data.issueUrl}`
      );
      setFormattedData(null);
      setInput('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create issue');
    } finally {
      setLoading(false);
    }
  };

  const getFormatTypeIcon = (type: string) => {
    const formatTypeObj = formatTypes.find(ft => ft.value === type);
    return formatTypeObj?.icon || <FormatIcon />;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Paper
      elevation={8}
      sx={{
        p: 4,
        borderRadius: 3,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 600 }}>
          Input Your Content
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Enter your text and select the format type. We'll transform it into a properly formatted Jira issue.
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
          <Box sx={{ flex: { xs: 1, md: 2 } }}>
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="outlined"
              placeholder="Enter your content here... (e.g., 'Fix login button not working on mobile devices')"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                },
              }}
            />
          </Box>
          <Box sx={{ flex: { xs: 1, md: 1 }, minWidth: 200 }}>
            <FormControl fullWidth>
              <InputLabel>Format Type</InputLabel>
              <Select
                value={formatType}
                onChange={(e) => setFormatType(e.target.value)}
                label="Format Type"
                sx={{ borderRadius: 2 }}
              >
                {formatTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {type.icon}
                      {type.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleFormat}
            disabled={loading || !input.trim()}
            startIcon={loading ? <CircularProgress size={20} /> : <FormatIcon />}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {loading ? 'Formatting...' : 'Format for Jira'}
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
          {success}
        </Alert>
      )}

      {formattedData && (
        <Box sx={{ mt: 4 }}>
          <Divider sx={{ mb: 3 }} />
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Formatted Jira Issue
          </Typography>
          
          <Card
            elevation={2}
            sx={{
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'primary.main',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3 }}>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Project Key
                    </Typography>
                    <Chip label={formattedData.projectKey} color="primary" size="small" />
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Issue Type
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getFormatTypeIcon(formattedData.issueType.toLowerCase())}
                      <Typography variant="body1">{formattedData.issueType}</Typography>
                    </Box>
                  </Box>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Priority
                    </Typography>
                    <Chip
                      label={formattedData.priority}
                      color={getPriorityColor(formattedData.priority) as any}
                      size="small"
                    />
                  </Box>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Summary
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {formattedData.summary}
                  </Typography>
                </Box>
                {formattedData.description && (
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Description
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        whiteSpace: 'pre-wrap',
                        bgcolor: 'grey.50',
                        p: 2,
                        borderRadius: 1,
                        border: '1px solid',
                        borderColor: 'grey.200',
                      }}
                    >
                      {formattedData.description}
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>

          <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
            <Button
              variant="outlined"
              onClick={() => setFormattedData(null)}
              sx={{ borderRadius: 2, textTransform: 'none' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleCreateIssue}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
              }}
            >
              {loading ? 'Creating...' : 'Create in Jira'}
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default JiraScheduler;
