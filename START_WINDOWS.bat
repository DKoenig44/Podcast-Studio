@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
 start "Podcast Studio Server" py -3 -m http.server 8765 --bind 127.0.0.1
) else (
 where python >nul 2>nul
 if errorlevel 1 (
  echo Bitte Python 3 installieren: https://www.python.org/downloads/
  pause
  exit /b 1
 )
 start "Podcast Studio Server" python -m http.server 8765 --bind 127.0.0.1
)
timeout /t 2 /nobreak >nul
start "" http://localhost:8765/
