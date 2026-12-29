@echo off
setlocal
chcp 65001 >nul
title RJSP AIO v1.0.2 - Build Installer + Portable
echo RJSP AIO v1.0.2 - Building Windows Installer + Portable + Checksums (x64)
echo Made by: RJSP (Rodney Jan S. Parian)
echo.

pushd "%~dp0.."
if errorlevel 1 goto :badpath

set "PS_EXE=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
if not exist "%PS_EXE%" set "PS_EXE=powershell"

"%PS_EXE%" -NoProfile -ExecutionPolicy Bypass -File "%~dp0build-windows.ps1" -Target all -Arch x64
set "RC=%errorlevel%"
popd

if not "%RC%"=="0" goto :failed
echo.
echo [SUCCESS] All builds finished. Check the "release" folder.
pause
exit /b 0

:badpath
echo [ERROR] Could not switch to Build Kit root folder.
pause
exit /b 1

:failed
echo.
echo [FAILED] Build exited with code %RC%.
echo Full log saved to: release\build-log.txt
pause
exit /b %RC%
