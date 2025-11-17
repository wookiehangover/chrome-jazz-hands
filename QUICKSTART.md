# Quick Start Guide

## Install the Extension

### First Time Setup

1. **Download MediaPipe files** (required, ~25MB)
   ```bash
   ./download-mediapipe.sh
   ```

2. **Build the extension**
   ```bash
   npm run build
   ```

### Load in Chrome

1. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or click the puzzle icon in Chrome toolbar → "Manage Extensions"

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to this project folder
   - Select the `dist` folder
   - Click "Select" or "Open"

4. **Verify Installation**
   - You should see "Jazz Hands - Hand Tracking Overlay" in your extensions list
   - The extension should be enabled (toggle switch is blue)

## Test the Extension

1. **Open any webpage** (e.g., google.com, youtube.com, or any site)

2. **Activate hand tracking**
   - Press `Cmd+Shift+H` (Mac) or `Ctrl+Shift+H` (Windows/Linux)
   - You'll see a notification: "Jazz Hands initializing..."
   - **IMPORTANT**: Your browser will prompt for camera access - click "Allow"
   - This is normal and required for hand tracking to work

3. **Use hand gestures**
   - Show your hand to the camera
   - You'll see three colored dots:
     - 🔴 Red dot = Thumb tip
     - 🔵 Blue dot = Index finger tip
     - 🟢 Green dot = Middle finger tip

4. **Try the gestures**

   **Pinch to Click**:
   - Pinch your thumb and index finger together
   - Position over a button or link
   - Release to click it

   **Scroll**:
   - Hold your index and middle fingers close together
   - Swipe up to scroll down
   - Swipe down to scroll up
   - Works on any scrollable page!

5. **Deactivate**
   - Press `Cmd+Shift+H` (or `Ctrl+Shift+H`) again to turn it off

## Tips for Best Results

- **Good lighting**: Make sure your hand is well-lit
- **Clear background**: Works best with a simple background
- **Distance**: Keep your hand 1-2 feet from the camera
- **Steady hand**: Try to keep your hand relatively still
- **Practice**: It takes a few tries to get the hang of the pinch gesture!

## Troubleshooting

### Camera permission denied
- When you activate Jazz Hands, the browser will show a camera permission prompt
- Make sure to click "Allow" when prompted
- If you accidentally clicked "Block", you can reset permissions:
  - Click the camera icon in the address bar (or lock icon)
  - Find "Camera" in the permissions list
  - Change it to "Allow"
  - Reload the page and try again

### Extension not working
- Check that the extension is enabled in `chrome://extensions/`
- Try reloading the extension (click the refresh icon)
- Check the browser console for errors (F12 → Console tab)

### Hand tracking not accurate
- Improve lighting conditions
- Move closer or farther from camera
- Make sure your whole hand is visible
- Try adjusting the angle of your hand

## Development

To make changes and rebuild:

```bash
# Make your changes to files in src/
npm run build

# Or use watch mode for automatic rebuilding
npm run dev

# Then reload the extension in chrome://extensions/
```

Enjoy controlling your browser with Jazz Hands! 🖐️✨

