@echo off
set /p ADMIN_PASSWORD=Задайте пароль администратора: 
if "%ADMIN_PASSWORD%"=="" (
  echo Пароль обязателен.
  pause
  exit /b 1
)
set PORT=4173
node server.js
pause
