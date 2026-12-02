@echo off
chcp 65001 >nul
cd /d "%~dp0"
title MineBlaze TAB Bot

if not exist ".env" (
  echo [ERROR] .env file not found.
  echo Copy .env.example to .env and fill in the values first.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies for the first run...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Starting MineBlaze TAB Bot...
call npm start
echo.
echo Bot stopped. Press any key to close this window.
pause >nul
