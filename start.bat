@echo off
echo Starting Jira Scheduler Application...
echo.
echo Make sure you have configured your Jira credentials in server/.env
echo.
echo Starting backend server...
start "Jira Scheduler Backend" cmd /k "cd server && npm run dev"
echo.
echo Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak >nul
echo.
echo Starting frontend...
start "Jira Scheduler Frontend" cmd /k "cd client && npm start"
echo.
echo Both servers are starting up!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
pause

