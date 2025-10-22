const axios = require('axios');

const workLogs = [
  {
    date: '2025-10-14',
    timeSpent: '8h',
    comment: 'Monday Work Log - 8 hours total. Meetings: Daily TechOPS (1h). Tasks: OSOPS-15626, OSOPS-15625, OSOPS-15624, OSOPS-15623, OSOPS-15622, OSOPS-15621, OSOPS-15620, OSOPS-15618 (7h total)'
  },
  {
    date: '2025-10-15',
    timeSpent: '8h',
    comment: 'Tuesday Work Log - 8 hours total. Meetings: Daily TechOPS (1h). Tasks: OSOPS-15643 (2h complex), OSOPS-15642, OSOPS-15641, OSOPS-15638, OSOPS-15637, OSOPS-15636, OSOPS-15633 (5h total)'
  },
  {
    date: '2025-10-16',
    timeSpent: '8h',
    comment: 'Wednesday Work Log - 8 hours total. Tasks: OSOPS-15654 (2h new team), OSOPS-15653, OSOPS-15652 (2h template), OSOPS-15651, OSOPS-15649, OSOPS-15647 (4h total)'
  },
  {
    date: '2025-10-17',
    timeSpent: '8h',
    comment: 'Thursday Work Log - 8 hours total. Meetings: Daily TechOPS (1h). Tasks: OSOPS-15685 (2h AI access), OSOPS-15679, OSOPS-15678, OSOPS-15676, OSOPS-15675, OSOPS-15673 (5h total)'
  },
  {
    date: '2025-10-18',
    timeSpent: '8h',
    comment: 'Friday Work Log - 8 hours total. Tasks: OSOPS-15672, OSOPS-15671, OSOPS-15669 (2h multiple modules), OSOPS-15668 (2h multiple modules), OSOPS-15667, OSOPS-15666 (4h total)'
  },
  {
    date: '2025-10-21',
    timeSpent: '8h',
    comment: 'Monday Work Log - 8 hours total. Meetings: Daily TechOPS (1h). Tasks: OSOPS-15665, OSOPS-15661, OSOPS-15658, OSOPS-15657, OSOPS-15655, OSOPS-15646 (2h multiple modules) (5h total)'
  },
  {
    date: '2025-10-22',
    timeSpent: '8h',
    comment: 'Tuesday Work Log - 8 hours total. Meetings: Daily TechOPS (1h). Tasks: OSOPS-15645, OSOPS-15644, OSOPS-15632, OSOPS-15631, OSOPS-15630, OSOPS-15629 (2h multiple modules) (5h total)'
  },
  {
    date: '2025-10-23',
    timeSpent: '8h',
    comment: 'Wednesday Work Log - 8 hours total. Tasks: OSOPS-15628, OSOPS-15627 (2h new hire), OSOPS-15626, OSOPS-15625, OSOPS-15624, OSOPS-15623, OSOPS-15622 (6h total)'
  }
];

async function logWorkToJira() {
  try {
    console.log('Starting to log weekly work to PMDE-24...');
    
    for (const workLog of workLogs) {
      console.log(`Logging work for ${workLog.date}...`);
      
      const response = await axios.post('http://localhost:5000/api/issues/PMDE-24/worklog', {
        timeSpent: workLog.timeSpent,
        started: `${workLog.date}T09:00:00.000+0000`,
        comment: workLog.comment
      });
      
      console.log(`✅ Successfully logged work for ${workLog.date}:`, response.data);
      
      // Wait 1 second between requests to avoid overwhelming the API
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('🎉 All weekly work has been successfully logged to PMDE-24!');
  } catch (error) {
    console.error('❌ Error logging work:', error.response?.data || error.message);
  }
}

logWorkToJira();
