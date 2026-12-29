@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || goto :node
if not exist .env.local copy .env.example .env.local
if not exist node_modules\pdfjs-dist\package.json call npm.cmd ci
if errorlevel 1 goto :failed
echo Start MongoDB first. Set MONGODB_URI in .env.local to use another MongoDB.
call npm.cmd run build
if errorlevel 1 goto :failed
echo Open http://127.0.0.1:3000 in your browser.
call npm.cmd start -- -H 127.0.0.1
goto :eof
:node
echo Install Node.js 24 with npm first.
:failed
pause
exit /b 1
