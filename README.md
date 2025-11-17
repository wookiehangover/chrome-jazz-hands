# Jazz Hands - Chrome Extension

A Chrome extension that adds hand tracking overlay to any webpage. Control your browser with hand gestures using your webcam!

## Features

- 🖐️ Real-time hand tracking using MediaPipe
- 👆 **Pinch gesture** (thumb + index finger) to click elements
- 📜 **Scroll gesture** (index + middle finger together, swipe up/down) to scroll pages
- ⌨️ Keyboard shortcut to toggle on/off
- 🎯 Works on any webpage
- 🔒 Privacy-focused: all processing happens locally in your browser

## Installation

### From Source

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Download MediaPipe files**
   ```bash
   ./download-mediapipe.sh
   ```
   This downloads the required MediaPipe WASM files and hand tracking model (~25MB total).

4. **Build the extension**
   ```bash
   npm run build
   ```
   This will create a `dist` folder with the compiled extension.

5. **Load the extension in Chrome**
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in the top right)
   - Click "Load unpacked"
   - Select the `dist` folder from this project

## Usage

1. **Activate hand tracking**
   - Press `Ctrl+Shift+H` (Windows/Linux) or `Cmd+Shift+H` (Mac)
   - The browser will prompt for camera permissions - click "Allow"
   - Note: Camera access is required for hand tracking to work

2. **Control with gestures**
   - Show your hand to the camera
   - **Pinch to click**: Pinch your thumb and index finger together to click on elements
   - **Scroll**: Hold your index and middle fingers close together, then swipe up or down to scroll
   - The overlay shows colored dots:
     - 🔴 Red = Thumb tip
     - 🔵 Blue = Index finger tip
     - 🟢 Green = Middle finger tip

3. **Deactivate**
   - Press the keyboard shortcut again to turn off hand tracking

## How It Works

The extension uses:
- **MediaPipe Hand Landmarker** for real-time hand tracking (bundled locally, ~25MB)
- **WebRTC** to access your webcam
- **Canvas API** to render hand landmarks overlay
- **Chrome Extension APIs** to inject into any webpage
- **Dual content scripts**: One in ISOLATED world (for chrome APIs) and one in MAIN world (for camera access)

### Gestures

**Pinch to Click**:
1. Detects when thumb and index finger are close together (< 10px)
2. Calculates the position on the webpage
3. Triggers a click event on the element at that position

**Scroll**:
1. Detects when index and middle fingers are close together (< 15px)
2. Tracks vertical movement of the two fingers
3. Scrolls the page proportionally to hand movement

### Architecture
The extension uses a clever dual-script approach:
- **Injector script** (ISOLATED world): Has access to Chrome APIs, injects the extension URL into the page
- **Content script** (MAIN world): Has access to `getUserMedia` for camera, uses injected URL to load MediaPipe files
- **MediaPipe files**: Bundled with the extension and marked as web-accessible resources

## Development

### Build for development (with watch mode)
```bash
npm run dev
```

### Project Structure
```
chrome-jazz-hands/
├── src/
│   ├── background.ts      # Background service worker
│   ├── content.ts         # Content script injected into pages
│   └── HandTracker.ts     # Hand tracking logic
├── manifest.json          # Chrome extension manifest
├── webpack.config.js      # Webpack configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Dependencies and scripts
```

## Privacy & Permissions

This extension requires:
- **Camera access**: To track your hand gestures (you'll be prompted when you first activate it)
- **Active tab**: To inject the hand tracking overlay
- **Scripting**: To inject the hand tracking code into pages
- **All URLs**: To work on any webpage you visit

**Important**: All video processing happens locally in your browser. No video or images are sent to any server.

### Camera Permissions
When you first activate Jazz Hands on a page, your browser will ask for camera permission. This is normal and required for the hand tracking to work. The extension runs in the page's context (MAIN world) which allows it to access the camera API directly.

## Troubleshooting

### Camera not working
- Make sure you've granted camera permissions to the extension
- Check that no other application is using your camera
- Try reloading the extension

### Hand tracking not accurate
- Ensure good lighting conditions
- Keep your hand clearly visible to the camera
- Try adjusting the distance from the camera

### Extension not loading
- Make sure you've run `npm run build` first
- Check the Chrome extensions page for any errors
- Try reloading the extension

## Credits

Built with:
- [MediaPipe](https://developers.google.com/mediapipe) by Google
- Based on the HandTracking React component

## License

MIT License - feel free to use and modify as you wish!

