@echo off
setlocal
pushd "%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0workers\parabol-ai-proxy\setup.ps1"
if errorlevel 1 echo Setup stopped. Review the message above.
popd
pause
