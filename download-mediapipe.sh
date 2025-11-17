#!/bin/bash

# Script to download MediaPipe WASM files and model

echo "📦 Downloading MediaPipe files..."

# Create directories
mkdir -p public/mediapipe/wasm

# Download WASM files (SIMD version)
echo "⬇️  Downloading vision_wasm_internal.js..."
curl -L -o public/mediapipe/wasm/vision_wasm_internal.js \
  https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm/vision_wasm_internal.js

echo "⬇️  Downloading vision_wasm_internal.wasm..."
curl -L -o public/mediapipe/wasm/vision_wasm_internal.wasm \
  https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm/vision_wasm_internal.wasm

# Download WASM files (No-SIMD version as fallback)
echo "⬇️  Downloading vision_wasm_nosimd_internal.js..."
curl -L -o public/mediapipe/wasm/vision_wasm_nosimd_internal.js \
  https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm/vision_wasm_nosimd_internal.js

echo "⬇️  Downloading vision_wasm_nosimd_internal.wasm..."
curl -L -o public/mediapipe/wasm/vision_wasm_nosimd_internal.wasm \
  https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm/vision_wasm_nosimd_internal.wasm

# Download hand landmarker model
echo "⬇️  Downloading hand_landmarker.task model..."
curl -L -o public/mediapipe/hand_landmarker.task \
  https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

echo "✅ MediaPipe files downloaded successfully!"
echo "📊 File sizes:"
ls -lh public/mediapipe/
ls -lh public/mediapipe/wasm/

