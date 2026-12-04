@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "irm https://llama.app/install.ps1 | iex"

powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$d=Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps'; $p=[Environment]::GetEnvironmentVariable('Path','User'); if (($p -split ';') -notcontains $d) {[Environment]::SetEnvironmentVariable('Path',($p+';'+$d).Trim(';'),'User')}"

set "PATH=%PATH%;%LOCALAPPDATA%\Microsoft\WindowsApps"

llama.exe version

pause