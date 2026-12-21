@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || goto neednode
where npm.cmd >nul 2>&1 || goto neednode
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)" || goto neednode
call npm.cmd ci --no-audit --no-fund || goto failed
call npm.cmd run preview || goto failed
call npm.cmd run dist:win || goto failed
echo Build complete. Artifacts are in "%CD%\release".
dir /b "release\*.exe"
exit /b 0
:neednode
echo Install Node.js 24 x64 with npm, then reopen this script.
exit /b 2
:failed
echo Build failed. See the error above.
exit /b 1
