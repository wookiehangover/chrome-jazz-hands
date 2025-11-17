# Testing Guide

## Pre-Testing Setup

1. **Reload the extension**
   - Go to `chrome://extensions/`
   - Find "Jazz Hands - Hand Tracking Overlay"
   - Click the refresh/reload icon 🔄

2. **Reload any open tabs**
   - Close and reopen tabs, or press Cmd+R (Ctrl+R)
   - This ensures the new content scripts are loaded

## Testing Steps

### Test 1: Basic Activation

1. Open any webpage (e.g., `test-page.html` or google.com)
2. Press `Cmd+Shift+H` (Mac) or `Ctrl+Shift+H` (Windows/Linux)
3. **Expected**: Notification appears: "Jazz Hands initializing..."
4. **Expected**: Browser prompts for camera permission
5. Click "Allow"
6. **Expected**: Notification changes to "Jazz Hands enabled! Pinch to click."

**Console Check**: Open DevTools (F12) and check console for:
```
Jazz Hands: Injector loaded, extension URL dispatched
Jazz Hands: Toggle requested, current state: false
Jazz Hands: Starting initialization...
Jazz Hands: Hand tracking enabled successfully
Jazz Hands: Final status: enabled
```

### Test 2: Hand Detection

1. With Jazz Hands enabled, show your hand to the camera
2. **Expected**: You should see two colored dots on screen:
   - 🔴 Red dot on your thumb tip
   - 🔵 Blue dot on your index finger tip
3. Move your hand around
4. **Expected**: Dots follow your fingertips smoothly

### Test 3: Pinch Gesture

1. Open `test-page.html` in Chrome
2. Enable Jazz Hands
3. Position your hand so the dots appear over a button
4. Pinch your thumb and index finger together
5. **Expected**: The button clicks!
6. **Expected**: Counter increments
7. **Expected**: Log entry appears

### Test 4: Deactivation

1. Press `Cmd+Shift+H` (or `Ctrl+Shift+H`) again
2. **Expected**: Notification: "Jazz Hands disabled"
3. **Expected**: Overlay disappears
4. **Expected**: Camera light turns off

### Test 5: CSP Compliance

Test on sites with strict CSP policies:

1. **GitHub**: https://github.com
2. **Google**: https://google.com
3. **Twitter/X**: https://twitter.com

For each site:
1. Enable Jazz Hands
2. **Expected**: No CSP errors in console
3. **Expected**: Hand tracking works normally

**Console Check**: Should NOT see errors like:
- ❌ "violates the following Content Security Policy directive"
- ❌ "Loading the script ... violates CSP"
- ❌ "Executing inline script violates CSP"

### Test 6: Multiple Tabs

1. Open 3 different tabs
2. Enable Jazz Hands in tab 1
3. Switch to tab 2, enable Jazz Hands
4. **Expected**: Works independently in each tab
5. Disable in tab 1
6. **Expected**: Still works in tab 2

## Troubleshooting

### Issue: "Extension URL not found" error

**Cause**: Injector script didn't load before content script

**Fix**: 
- Reload the extension
- Reload the page
- Check that both `injector.js` and `content.js` are in manifest

### Issue: Camera permission denied

**Cause**: User clicked "Block" or camera is in use

**Fix**:
- Click camera icon in address bar
- Change permission to "Allow"
- Reload page and try again

### Issue: No dots appear

**Possible causes**:
1. Hand not visible to camera
2. Poor lighting
3. Camera not working

**Fix**:
- Check camera works in other apps
- Improve lighting
- Move hand closer to camera
- Check console for errors

### Issue: Pinch doesn't click

**Possible causes**:
1. Fingers not close enough
2. Hand moving too fast
3. Element not clickable

**Fix**:
- Pinch fingers closer together (< 10px apart)
- Hold hand steady
- Try on a known clickable element (button)

## Debug Mode

To see detailed logs:

1. Open DevTools (F12)
2. Go to Console tab
3. Filter by "Jazz Hands"
4. Enable Jazz Hands
5. Watch the log messages

Key messages to look for:
- ✅ "Injector loaded, extension URL dispatched"
- ✅ "Starting initialization..."
- ✅ "Hand tracking enabled successfully"
- ✅ "Clicked element" (when pinching)

## Success Criteria

All tests should pass:
- [ ] Extension loads without errors
- [ ] Keyboard shortcut activates hand tracking
- [ ] Camera permission prompt appears
- [ ] Hand landmarks detected and displayed
- [ ] Pinch gesture triggers clicks
- [ ] Works on sites with strict CSP
- [ ] No CSP violations in console
- [ ] Can enable/disable multiple times
- [ ] Works in multiple tabs independently

If all tests pass: 🎉 **Extension is working perfectly!**

