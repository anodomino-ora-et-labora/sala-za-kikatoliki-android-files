@echo off
rem setup.bat - Windows entry point for scripts/setup.js.
rem Usage (from the project root):  setup.bat
cd /d "%~dp0"
node scripts/setup.js
if errorlevel 1 pause