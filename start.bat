@echo off
cd /d "%~dp0"

where node >nul 2>nul || (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this again.
  goto :end
)

if not exist .env echo DATABASE_URL=""> .env

findstr /c:"postgresql://" .env >nul || (
  echo Paste your Neon connection string between the quotes, save, then close Notepad.
  notepad .env
)
findstr /c:"postgresql://" .env >nul || (
  echo No connection string found in .env. Run this again after adding it.
  goto :end
)

echo Installing packages. The first run takes a few minutes...
call npm install || goto :failed

echo Creating database tables...
call npm run db:migrate || goto :failed

echo Starting the server. Keep this window open. Press Ctrl+C to stop.
start "" /b cmd /c "timeout /t 10 >nul & start http://localhost:3000/api/health & start http://localhost:3000"
call npm run dev
goto :end

:failed
echo.
echo Something failed. Copy the error text above and send it to Claude. Do not send your .env file.

:end
pause
