@echo off
color 0A
title DevX AutoPost by Dev X Sabbir
cd /d "%~dp0"
echo ==================================================
echo   DevX AutoPost v1.5.1 by Dev X Sabbir
echo ==================================================
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Install Node.js 18+ from https://nodejs.org then run START.bat again.
  pause
  exit /b 1
)
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 http://localhost:4173/api/health | Out-Null; exit 0 } catch { exit 1 }" >nul 2>nul
if not errorlevel 1 (
  echo DevX AutoPost is already running - opening your browser.
  start http://localhost:4173
  exit /b 0
)
echo Starting server on http://localhost:4173 ...
echo Keep this window open while using the tool.
start "" /min cmd /c "timeout /t 2 >nul && start http://localhost:4173"
node server.js
pause
