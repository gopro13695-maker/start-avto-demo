#!/usr/bin/env bash
set -e
read -rsp 'Задайте пароль администратора: ' ADMIN_PASSWORD
printf '\n'
export ADMIN_PASSWORD
export PORT="${PORT:-4173}"
node server.js
