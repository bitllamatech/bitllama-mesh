#!/bin/bash

cd "$(dirname "$0")"

echo "Bitllama Mesh Node"

nvidia-smi

export CUDA_VISIBLE_DEVICES=0

./llama.cpp/build/bin/ggml-rpc-server \
    -H 127.0.0.1 \
    -p 50052 \
    -c