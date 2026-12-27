@echo off
cd /d "%~dp0"
node scripts/gallery.mjs --watch
if errorlevel 1 pause
