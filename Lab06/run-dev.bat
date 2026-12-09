@echo off
cd /d "%~dp0"
if not exist node_modules call npm.cmd install
call npm.cmd run db:generate
call npm.cmd run db:push
call npm.cmd run seed
call npm.cmd run dev
