@echo off
setlocal

cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or not available in PATH.
  echo Please install Node.js LTS first: https://nodejs.org
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Please reinstall Node.js LTS.
  pause
  exit /b 1
)

echo Starting Math Question Bank...
echo.

if not exist "node_modules" (
  echo Installing backend packages...
  call npm.cmd install
  if errorlevel 1 (
    echo Backend package installation failed.
    pause
    exit /b 1
  )
)

if not exist "frontend\node_modules" (
  echo Installing frontend packages...
  call npm.cmd --prefix "%~dp0frontend" install
  if errorlevel 1 (
    echo Frontend package installation failed.
    pause
    exit /b 1
  )
)

echo Launching backend at http://localhost:3000
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3000/api/questions' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  start "Math Bank Backend" cmd /k "cd /d ""%~dp0"" && npm.cmd start"
) else (
  echo Backend is already running. Reusing it.
)

echo Launching frontend at http://localhost:5173
powershell -NoProfile -ExecutionPolicy Bypass -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:5173' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
  start "Math Bank Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm.cmd run dev"
) else (
  echo Frontend is already running. Reusing it.
)

echo Waiting a few seconds before opening the browser...
timeout /t 5 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Math Bank is starting.
echo Keep the two terminal windows open while using the app.
echo Close those two windows when you want to stop it.
pause
