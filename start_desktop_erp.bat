@echo off
title Sri Maruthi School ERP - Desktop Server
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  call npm install
)
echo Starting Sri Maruthi School ERP on http://localhost:3000
start "" "http://localhost:3000"
npm start
pause
