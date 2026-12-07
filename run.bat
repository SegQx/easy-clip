@echo off
chcp 65001 >nul
set PYTHONIOENCODING=utf-8
cd /d "%~dp0"
echo Easy Clip

where python >nul 2>&1
if %errorlevel%==0 (
  python app.py
) else (
  where py >nul 2>&1
  if %errorlevel%==0 (
    py -3 app.py
  ) else (
    echo Easy Clip needs Python 3.10 or newer.
    echo https://www.python.org/downloads/
    echo Or download EasyClip.exe from the GitHub releases.
    pause
    exit /b 1
  )
)

echo.
echo Easy Clip stopped.
pause
