@echo off
setlocal
title CANAVEDA - Local Server
cd /d "%~dp0"

echo ==============================================
echo    CANAVEDA - Natural Fiber Research and Dev
echo ==============================================
echo.

if not exist "node_modules" (
  echo [setup] Installing dependencies...
  call npm install
  if errorlevel 1 goto :error
)

if not exist ".next\BUILD_ID" (
  echo [build] Building production bundle...
  call npm run build
  if errorlevel 1 goto :error
)

rem --- Pick a free port starting at 3000 ---
set "PORT=3000"
for /f %%p in ('powershell -NoProfile -Command "$p=3000; while (Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue) { $p++ }; $p"') do set "PORT=%%p"

echo [run] Server:  http://localhost:%PORT%
echo [run] Admin:   http://localhost:%PORT%/admin
echo [run] Press Ctrl+C to stop the server.
echo.

rem --- Open the browser once the server is ready ---
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for ($i=0; $i -lt 120; $i++) { try { $c = New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1', %PORT%); $c.Close(); Start-Process 'http://localhost:%PORT%'; break } catch { Start-Sleep -Milliseconds 500 } }"

set "PORT=%PORT%"
call npm start

goto :eof

:error
echo.
echo [error] Startup failed. Read the messages above.
pause
