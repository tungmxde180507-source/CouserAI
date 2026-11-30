@echo off
cd /d "%~dp0team-board-vague"
start "" http://localhost:3000
node server.js
pause
