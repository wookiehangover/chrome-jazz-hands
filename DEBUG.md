# Debugging Guide

## How to Debug the Extension

1. **Reload the extension** in `chrome://extensions/` (click refresh 🔄)
2. **Open a webpage** (e.g., test-page.html or any site)
3. **Open DevTools** (F12 or Cmd+Option+I)
4. **Go to Console tab**
5. **Press `Cmd+Shift+H`** (or `Ctrl+Shift+H`)
6. **Watch the console output**

## Expected Console Output (Success)

When everything works correctly, you should see:

```
Jazz Hands: Injector loaded, extension URL stored and dispatched
Jazz Hands: Toggle requested, current state: false
Jazz Hands: Starting initialization...
Jazz Hands: HandTracker.initialize() called
Jazz Hands: DOM elements created and added to page
Jazz Hands: Getting extension URL...
Jazz Hands: Extension URL loaded from data attribute
Jazz Hands: Extension URL: chrome-extension://[extension-id]/
Jazz Hands: Loading MediaPipe vision tasks...
Jazz Hands: MediaPipe vision tasks loaded
Jazz Hands: Creating HandLandmarker...
Jazz Hands: HandLandmarker created successfully
Jazz Hands: Requesting camera access...
[Browser shows camera permission prompt - CLICK ALLOW]
Jazz Hands: Camera access granted!
Jazz Hands: Video stream attached to video element
Jazz Hands: Waiting for video to be ready...
Jazz Hands: Video metadata loaded
Jazz Hands: Canvas size set to 640 x 480
Jazz Hands: Video playing
Jazz Hands: Video can play
Jazz Hands: Starting frame processing
Jazz Hands: Initialization complete!
Jazz Hands: Hand tracking enabled successfully
Jazz Hands: Final status: enabled
```

## Common Issues & What to Look For

### Issue 1: Extension URL Not Found

**Console shows:**
```
Jazz Hands: Getting extension URL...
Jazz Hands: Waiting for extension URL event...
[5 seconds later]
Jazz Hands: Failed to initialize hand tracking: Error: Timeout waiting for extension URL
```

**Cause**: Injector script didn't run or failed

**Fix**:
1. Check that `injector.js` is in the `dist/` folder
2. Reload the extension
3. Reload the page
4. Check for errors in the extension's service worker console

### Issue 2: MediaPipe Files Not Loading

**Console shows:**
```
Jazz Hands: Extension URL: chrome-extension://[id]/
Jazz Hands: Loading MediaPipe vision tasks...
[Hangs or errors]
```

**Cause**: MediaPipe files missing or not web-accessible

**Fix**:
1. Check that `dist/mediapipe/` folder exists and has files
2. Run `./download-mediapipe.sh` if files are missing
3. Run `npm run build` to copy files to dist
4. Check manifest has `web_accessible_resources` for mediapipe/*

### Issue 3: Camera Permission Not Requested

**Console shows:**
```
Jazz Hands: Requesting camera access...
[Hangs - no permission prompt appears]
```

**Possible causes**:
1. Camera already in use by another app
2. Browser doesn't have camera permission
3. Running on insecure context (http:// instead of https://)

**Fix**:
1. Close other apps using camera (Zoom, Skype, etc.)
2. Check System Preferences → Security & Privacy → Camera → Chrome is allowed
3. Test on https:// or localhost (http://localhost works)
4. Try in an incognito window

### Issue 4: Camera Permission Denied

**Console shows:**
```
Jazz Hands: Requesting camera access...
Jazz Hands: Camera access error: NotAllowedError
Jazz Hands: Failed to initialize: Camera permission denied
```

**Cause**: User clicked "Block" or camera blocked in settings

**Fix**:
1. Click the camera icon (or lock icon) in address bar
2. Find "Camera" permission
3. Change to "Allow"
4. Reload page and try again

### Issue 5: No Camera Found

**Console shows:**
```
Jazz Hands: Camera access error: NotFoundError
Jazz Hands: Failed to initialize: No camera found
```

**Cause**: No camera connected

**Fix**:
1. Connect a webcam
2. Check camera works in other apps
3. Restart browser

## Advanced Debugging

### Check Extension Service Worker

1. Go to `chrome://extensions/`
2. Find "Jazz Hands" extension
3. Click "service worker" link (under "Inspect views")
4. Check for errors in that console

### Check Content Script Injection

In the page console, type:
```javascript
document.documentElement.getAttribute('data-jazz-hands-extension-url')
```

Should return: `"chrome-extension://[your-extension-id]/"`

If it returns `null`, the injector script didn't run.

### Check MediaPipe Files

In the page console, type:
```javascript
const url = document.documentElement.getAttribute('data-jazz-hands-extension-url');
fetch(url + 'mediapipe/hand_landmarker.task').then(r => console.log('Model file:', r.ok));
```

Should log: `Model file: true`

If it logs `false` or errors, the files aren't accessible.

### Check Camera API

In the page console, type:
```javascript
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    console.log('Camera works!', stream);
    stream.getTracks().forEach(t => t.stop());
  })
  .catch(err => console.error('Camera error:', err));
```

This tests if camera access works independently of the extension.

## Getting Help

If you're still stuck, please provide:
1. Full console output (copy/paste)
2. Chrome version
3. Operating system
4. What step it gets stuck on
5. Any error messages

