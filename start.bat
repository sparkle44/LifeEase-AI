@echo off
setlocal
cd /d "%~dp0"
if not exist "backend\.venv\Scripts\python.exe" (
  echo Backend environment missing. Follow the setup steps in README.md first.
  pause
  exit /b 1
)
if not exist "frontend\node_modules" (
  echo Frontend dependencies missing. Run npm install in the frontend folder first.
  pause
  exit /b 1
)
start "LifeEase API" cmd /k "cd /d ""%~dp0backend"" && .venv\Scripts\python.exe -m uvicorn app.main:app --reload"
start "LifeEase Web" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"
endlocal
