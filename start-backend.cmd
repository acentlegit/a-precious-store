@echo off
title Aurora Prism - Backend
cd /d "%~dp0backend"
if not exist .env copy .env.example .env
echo.
echo Starting backend... Keep this window open.
echo When you see "Backend running on http://localhost:3000", the app will work.
echo.
npm run dev
pause
