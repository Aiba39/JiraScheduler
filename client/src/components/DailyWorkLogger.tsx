import React, { useState } from 'react';
import {
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  IconButton,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Save as SaveIcon,
  Work as WorkIcon,
  AccessTime as TimeIcon,
  Groups as MeetingIcon,
  Assignment as TaskIcon,
} from '@mui/icons-material';
import axios from 'axios';

interface WorkEntry {
  id: string;
  type: 'meeting' | 'task';
  description: string;
  duration: string;
  ticketNumber?: string;
}

const DailyWorkLogger: React.FC = () => {
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSpent, setTimeSpent] = useState('8');
  const [meetings, setMeetings] = useState<WorkEntry[]>([]);
  const [tasks, setTasks] = useState<WorkEntry[]>([]);
  const [newMeeting, setNewMeeting] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newTaskTicket, setNewTaskTicket] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addMeeting = () => {
    if (!newMeeting.trim()) {
      setError('Please enter a meeting description');
      return;
    }

    const meeting: WorkEntry = {
      id: Date.now().toString(),
      type: 'meeting',
      description: newMeeting.trim(),
      duration: '1 hour'
    };

    setMeetings(prev => [...prev, meeting]);
    setNewMeeting('');
    setSuccess('Meeting added successfully!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const addTask = () => {
    if (!newTask.trim()) {
      setError('Please enter a task description');
      return;
    }

    const task: WorkEntry = {
      id: Date.now().toString(),
      type: 'task',
      description: newTask.trim(),
      duration: '1 hour',
      ticketNumber: newTaskTicket.trim() || undefined
    };

    setTasks(prev => [...prev, task]);
    setNewTask('');
    setNewTaskTicket('');
    setSuccess('Task added successfully!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const deleteMeeting = (id: string) => {
    setMeetings(prev => prev.filter(meeting => meeting.id !== id));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const parseBulkInput = () => {
    if (!bulkInput.trim()) {
      setError('Please enter some work items');
      return;
    }

    const lines = bulkInput.split('\n').filter(line => line.trim());
    const newMeetings: WorkEntry[] = [];
    const newTasks: WorkEntry[] = [];

    // Check if it contains ticket numbers (OSOPS-XXXX format)
    const hasTickets = lines.some(line => 
      line.trim().match(/^[A-Z]+-\d+$/)
    );

    if (hasTickets) {
      // Parse the format where ticket and description are on separate lines
      // Pattern: OSOPS-XXXX on one line, description on the next line
      let currentTicket = '';
      let currentDescription = '';
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        // Skip header lines and empty lines
        if (line.toLowerCase().includes('key') || 
            line.toLowerCase().includes('summary') ||
            line.toLowerCase().includes('time') ||
            line.toLowerCase().includes('created') ||
            line.toLowerCase().includes('updated') ||
            line.toLowerCase().includes('due') ||
            line.startsWith('|---') ||
            line === '') {
          continue;
        }
        
        // Look for ticket number (OSOPS-XXXX format)
        const ticketMatch = line.match(/^([A-Z]+-\d+)$/);
        if (ticketMatch) {
          // Start new task (we save it when we get the description)
          currentTicket = ticketMatch[1];
          currentDescription = '';
        } else if (currentTicket && line.length > 0 && !line.match(/^[A-Z]+-\d+$/)) {
          // This is the description for the current ticket (skip empty lines)
          currentDescription = line;
          
          // IMMEDIATELY save the task when we have both ticket and description
          // Determine duration based on complexity
          let duration = '1 hour';
          const descLower = currentDescription.toLowerCase();
          
          // Report/Analysis/Investigation: 3-4 hours
          if (descLower.includes('report') || 
              descLower.includes('analysis') || 
              descLower.includes('investigation') ||
              descLower.includes('provide report')) {
            duration = '4 hours';
          }
          // Troubleshooting/Problem/Issue/Bug/Fix: 2-3 hours
          else if (descLower.includes('troubleshoot') || 
                   descLower.includes('problem') || 
                   descLower.includes('issue') ||
                   descLower.includes('bug') ||
                   descLower.includes('fix') ||
                   descLower.includes('error')) {
            duration = '3 hours';
          }
          // Setup/Configuration/Migration: 2-3 hours
          else if (descLower.includes('setup') || 
                   descLower.includes('configuration') || 
                   descLower.includes('migration') ||
                   descLower.includes('new team') ||
                   descLower.includes('new hire')) {
            duration = '2 hours';
          }
          // Access requests: 1 hour (default)
          else {
            duration = '1 hour';
          }
          
          newTasks.push({
            id: `parsed-task-${Date.now()}-${i}`,
            type: 'task',
            description: currentDescription,
            duration: duration,
            ticketNumber: currentTicket
          });
          
          // Reset for next task
          currentTicket = '';
          currentDescription = '';
        }
      }
      
      // Meetings are added dynamically per day in the preview/logging functions
      // No need to add them here or cap hours - the daily distribution handles that
    }

    setMeetings(prev => [...prev, ...newMeetings]);
    setTasks(prev => [...prev, ...newTasks]);
    setBulkInput('');
    setSuccess(`Parsed ${newMeetings.length} meetings and ${newTasks.length} tasks successfully!`);
    setTimeout(() => setSuccess(null), 3000);
  };

  const formatWorkDescription = () => {
    let description = '';
    
    // Get the start day of week (0 = Sunday, 1 = Monday, ..., 5 = Friday)
    const startDate = new Date(workDate);
    const startDayOfWeek = startDate.getDay(); // 0-6 (Sunday-Saturday)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to midnight for comparison
    startDate.setHours(0, 0, 0, 0);
    
    // Check if start date is in the future
    if (startDate > today) {
      description += 'Selected date is in the future. Please select today or a past date.\n';
      return description;
    }
    
    // Calculate how many days until Friday OR today (whichever comes first)
    // Monday = 1, Friday = 5, so if we start on Wednesday (3), we have 3 days (Wed, Thu, Fri)
    const daysUntilFriday = startDayOfWeek === 0 ? 0 : (5 - startDayOfWeek + 1);
    
    // Calculate how many days until today
    const timeDiff = today.getTime() - startDate.getTime();
    const daysUntilToday = Math.floor(timeDiff / (1000 * 60 * 60 * 24)) + 1; // +1 to include start date
    
    // Use the minimum of the two
    const workDays = Math.min(daysUntilFriday, daysUntilToday);
    
    // If starting on weekend, no work days
    if (startDayOfWeek === 0 || startDayOfWeek === 6) {
      description += 'Selected date is a weekend. Please select a weekday (Monday-Friday).\n';
      return description;
    }
    
    // Distribute tasks across remaining work days with dynamic time allocation
    let taskIndex = 0;
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    for (let dayOffset = 0; dayOffset < workDays; dayOffset++) {
      if (taskIndex >= tasks.length) break;
      
        const currentDayOfWeek = startDayOfWeek + dayOffset;
        const dayName = daysOfWeek[currentDayOfWeek];
        let meetingHours = 0;
      
      description += `**Day ${dayOffset + 1} (${dayName}):**\n`;
      
      // Add meetings based on day of week
      // 2 = Tuesday, 4 = Thursday, 5 = Friday
        if (currentDayOfWeek === 2 || currentDayOfWeek === 4) { // Tuesday or Thursday
          description += '**Meetings:**\n';
          description += '- Daily TechOPS (1 hour)\n\n';
          meetingHours = 1;
        } else if (currentDayOfWeek === 5) { // Friday
          description += '**Meetings:**\n';
          description += '- PSU JF Team (1 hour)\n\n';
          meetingHours = 1;
        }
      
      // Calculate how many hours we have for tasks
      const maxHoursForDay = 8;
      let remainingHours = maxHoursForDay - meetingHours;
      const dailyTasks = [];
      
      // Add tasks until we reach 8 hours
      // Try to fit as many tasks as possible by looking ahead
      let tempIndex = taskIndex;
      while (tempIndex < tasks.length && remainingHours > 0) {
        const task = tasks[tempIndex];
        const taskHours = parseInt(task.duration.match(/\d+/)?.[0] || '1');
        
        if (taskHours <= remainingHours) {
          dailyTasks.push(task);
          remainingHours -= taskHours;
          tempIndex++;
        } else {
          // Task doesn't fit, try next one
          tempIndex++;
          // If we've looked ahead too far without finding anything, stop
          if (tempIndex - taskIndex > 10) break;
        }
      }
      
      // Update taskIndex to skip all processed tasks
      taskIndex = tempIndex;
      
      if (dailyTasks.length === 0) break;
      
      description += '**Tasks:**\n';
      description += '|Ticket|Description|Time|\n';
      description += '|---|---|---|\n';
      
      dailyTasks.forEach(task => {
        const ticketNumber = task.ticketNumber || 'N/A';
        const descriptionText = task.description;
        const time = task.duration;
        
        description += `|${ticketNumber}|${descriptionText}|${time}|\n`;
      });
      
      description += '\n---\n\n';
    }

    return description.trim();
  };

  const logWorkToJira = async () => {
    if (meetings.length === 0 && tasks.length === 0) {
      setError('Please add at least one meeting or task');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Get the selected date and create dates until end of week
      const startDate = new Date(workDate);
      const startDayOfWeek = startDate.getDay(); // 0-6 (Sunday-Saturday)
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Reset time to midnight for comparison
      startDate.setHours(0, 0, 0, 0);
      
      // Check if start date is in the future
      if (startDate > today) {
        setError('Selected date is in the future. Please select today or a past date.');
        setLoading(false);
        return;
      }
      
      // If starting on weekend, show error
      if (startDayOfWeek === 0 || startDayOfWeek === 6) {
        setError('Selected date is a weekend. Please select a weekday (Monday-Friday).');
        setLoading(false);
        return;
      }
      
      // Calculate how many days until Friday (inclusive)
      const daysUntilFriday = 5 - startDayOfWeek + 1; // +1 to include the start day
      
      // Calculate how many days until today (inclusive)
      const timeDiff = today.getTime() - startDate.getTime();
      const daysUntilToday = Math.floor(timeDiff / (1000 * 60 * 60 * 24)) + 1; // +1 to include start date
      
      // Use the minimum of the two
      const workDays = Math.min(daysUntilFriday, daysUntilToday);
      
      const weekDates = [];
      
      // Generate working days from selected date until Friday OR today
      for (let i = 0; i < workDays; i++) {
        // Use a more reliable date calculation method
        const currentDate = new Date(startDate.getTime() + (i * 24 * 60 * 60 * 1000));
        // Use local date string to avoid timezone issues
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, '0');
        const day = String(currentDate.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        weekDates.push(dateString);
      }
      
      // Distribute tasks across remaining work days with dynamic time allocation
      let taskIndex = 0;
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      // Log work for each day of the week
      const logPromises = weekDates.map(async (date, dayOffset) => {
        if (taskIndex >= tasks.length) {
          return null;
        }
        
        const currentDayOfWeek = startDayOfWeek + dayOffset;
        let meetingHours = 0;
        
        // Format work description for this day
        let description = '';
        
        // Add meetings based on day of week
        // 2 = Tuesday, 4 = Thursday, 5 = Friday
        if (currentDayOfWeek === 2 || currentDayOfWeek === 4) { // Tuesday or Thursday
          description += '**Meetings:**\n';
          description += '- Daily TechOPS (1 hour)\n\n';
          meetingHours = 1;
        } else if (currentDayOfWeek === 5) { // Friday
          description += '**Meetings:**\n';
          description += '- PSU JF Team (1 hour)\n\n';
          meetingHours = 1;
        }
        
        // Calculate how many hours we have for tasks
        const maxHoursForDay = 8;
        let remainingHours = maxHoursForDay - meetingHours;
        const dailyTasks = [];
        
        // Add tasks until we reach 8 hours
        // Try to fit as many tasks as possible by looking ahead
        let tempIndex = taskIndex;
        while (tempIndex < tasks.length && remainingHours > 0) {
          const task = tasks[tempIndex];
          const taskHours = parseInt(task.duration.match(/\d+/)?.[0] || '1');
          
          if (taskHours <= remainingHours) {
            dailyTasks.push(task);
            remainingHours -= taskHours;
            tempIndex++;
          } else {
            // Task doesn't fit, try next one
            tempIndex++;
            // If we've looked ahead too far without finding anything, stop
            if (tempIndex - taskIndex > 10) break;
          }
        }
        
        // Update taskIndex to skip all processed tasks
        taskIndex = tempIndex;
        
        if (dailyTasks.length === 0) {
          return null;
        }
        
        // Add tasks for this day
        description += '**Tasks:**\n';
        description += '|Ticket|Description|Time|\n';
        description += '|---|---|---|\n';
        
        dailyTasks.forEach(task => {
          const ticketNumber = task.ticketNumber || 'N/A';
          const descriptionText = task.description;
          const time = task.duration;
          
          description += `|${ticketNumber}|${descriptionText}|${time}|\n`;
        });
        
        // Calculate total time for this day
        const totalTaskHours = dailyTasks.reduce((sum, task) => {
          return sum + parseInt(task.duration.match(/\d+/)?.[0] || '1');
        }, 0);
        const totalHours = meetingHours + totalTaskHours;
        
        const workLogData = {
          timeSpent: `${totalHours}h`,
          started: `${date}T09:00:00.000+0000`,
          comment: description.trim()
        };
        
        return axios.post(`http://localhost:5000/api/issues/PMDE-24/worklog`, workLogData);
      });
      
      // Filter out null promises and wait for all
      await Promise.all(logPromises.filter(p => p !== null));
      
      setSuccess(
        `Work logged successfully to PMDE-24 for the week! ` +
        `Tasks distributed across ${weekDates.length} days from ${weekDates[0]} to ${weekDates[weekDates.length - 1]}`
      );
      
      // Clear all entries after successful save
      setMeetings([]);
      setTasks([]);
    } catch (err: any) {
      console.error('Error logging work:', err);
      setError(err.response?.data?.error || 'Failed to log work to Jira');
    } finally {
      setLoading(false);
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
        <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
          <WorkIcon color="primary" />
          Log Work: PMDE-24
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Log your daily work activities in the format required by Jira.
        </Typography>

        {/* Time and Date Section */}
        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'grey.300' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TimeIcon color="primary" />
              Time Entry
            </Typography>
            
            <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
              <TextField
                label="Time Spent*"
                value={timeSpent}
                onChange={(e) => setTimeSpent(e.target.value)}
                helperText="An estimate of how much time you have spent working (e.g., 8h)"
                sx={{ minWidth: 150 }}
              />
              <TextField
                label="Date Started*"
                type="date"
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 200 }}
              />
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Remaining Estimate: Use existing estimate of 8h
            </Typography>
          </CardContent>
        </Card>

        {/* Bulk Input Section */}
        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'grey.300' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Bulk Work Input
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Paste your weekly work list here. Format: One item per line, starting with ticket number or meeting name.
            </Typography>
            
            <TextField
              fullWidth
              multiline
              rows={8}
              placeholder={`Paste your work list here, for example:
OSOPS-15685 Access to Growth AI
OSOPS-15679 Disney Client Access Request 18/09/25
OSOPS-15678 Beiersdorf Client Access [EXTERNAL]
Daily TechOPS meeting
OSOPS-15676 L'Oreal User Access [External] LATAM`}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              sx={{ mb: 2 }}
            />
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                onClick={parseBulkInput}
                startIcon={<AddIcon />}
                disabled={!bulkInput.trim()}
              >
                Parse Work List
              </Button>
              <Button
                variant="outlined"
                onClick={() => setBulkInput('')}
              >
                Clear
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Work Description Section */}
        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'grey.300' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Work Description
            </Typography>

            {/* Meetings Section */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <MeetingIcon color="primary" />
                Meetings:
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                  fullWidth
                  placeholder="Enter meeting description (e.g., Daily TechOPS)"
                  value={newMeeting}
                  onChange={(e) => setNewMeeting(e.target.value)}
                />
                <Button
                  variant="outlined"
                  onClick={addMeeting}
                  startIcon={<AddIcon />}
                  disabled={!newMeeting.trim()}
                >
                  Add
                </Button>
              </Box>
              
              {meetings.map((meeting) => (
                <Card key={meeting.id} sx={{ mb: 1, bgcolor: 'grey.50' }}>
                  <CardContent sx={{ py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">
                      {meeting.description} ({meeting.duration})
                    </Typography>
                    <IconButton onClick={() => deleteMeeting(meeting.id)} size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </CardContent>
                </Card>
              ))}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Tasks Section */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TaskIcon color="primary" />
                Tasks:
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                  placeholder="Ticket number (e.g., OSOPS-15685)"
                  value={newTaskTicket}
                  onChange={(e) => setNewTaskTicket(e.target.value)}
                  sx={{ minWidth: 200 }}
                />
                <TextField
                  fullWidth
                  placeholder="Enter task description"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                />
                <Button
                  variant="outlined"
                  onClick={addTask}
                  startIcon={<AddIcon />}
                  disabled={!newTask.trim()}
                >
                  Add
                </Button>
              </Box>
              
              {tasks.map((task) => (
                <Card key={task.id} sx={{ mb: 1, bgcolor: 'grey.50' }}>
                  <CardContent sx={{ py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="body2">
                      {task.ticketNumber && `${task.ticketNumber} `}{task.description} ({task.duration})
                    </Typography>
                    <IconButton onClick={() => deleteTask(task.id)} size="small" color="error">
                      <DeleteIcon />
                    </IconButton>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* Preview Section */}
        {(meetings.length > 0 || tasks.length > 0) && (
          <Card sx={{ mb: 3, border: '1px solid', borderColor: 'primary.main' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Preview - Work Description:
              </Typography>
              <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1, fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                {formatWorkDescription()}
              </Box>
            </CardContent>
          </Card>
        )}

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

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            onClick={logWorkToJira}
            disabled={loading || (meetings.length === 0 && tasks.length === 0)}
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, px: 4 }}
          >
            {loading ? 'Logging Work...' : 'Log Work'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default DailyWorkLogger;