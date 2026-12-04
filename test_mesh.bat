curl http://127.0.0.1:11437/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {
        "role": "user",
        "content": "What is Bitllama Mesh?"
      }
    ],
    "max_tokens": 256,
    "stream": true
  }'