@echo off
title Bitllama Mesh Installer
cd /d "%~dp0"

if not exist "llama.cpp" (
    git clone https://github.com/ggml-org/llama.cpp.git
    if errorlevel 1 goto error
)

cd llama.cpp

cmake -B build -DGGML_CUDA=ON -DGGML_RPC=ON
if errorlevel 1 goto error

cmake --build build --config Release --parallel
if errorlevel 1 goto error

echo Bitllama Mesh installed.
pause
exit /b 0

:error
echo Installation failed.
pause
exit /b 1