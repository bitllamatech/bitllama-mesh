@echo off
title Bitllama Mesh Node
cd /d "%~dp0"

set CUDA_VISIBLE_DEVICES=0

nvidia-smi

llama.cpp\build\bin\Release\ggml-rpc-server.exe -H 127.0.0.1 -p 50052 -c

pause