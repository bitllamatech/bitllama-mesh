#!/bin/bash

set -e

cd "$(dirname "$0")"

sudo apt update
sudo apt install -y git cmake build-essential libcurl4-openssl-dev

if [ ! -d "llama.cpp" ]; then
    git clone https://github.com/ggml-org/llama.cpp.git
fi

cd llama.cpp

cmake -B build \
    -DGGML_CUDA=ON \
    -DGGML_RPC=ON \
    -DCMAKE_BUILD_TYPE=Release

cmake --build build --config Release -j "$(nproc)"

echo "Bitllama Mesh installed."