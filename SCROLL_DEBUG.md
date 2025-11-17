# Scroll Gesture Debugging Guide

## How to Test the Scroll Gesture

1. **Reload the extension** in `chrome://extensions/`
2. **Reload your test page** (make sure it's scrollable - add content if needed)
3. **Open DevTools Console** (F12)
4. **Activate Jazz Hands** (Cmd+Shift+H or Ctrl+Shift+H)
5. **Try the scroll gesture**

## What to Look For

### Visual Feedback

When scroll mode is active, you should see:
- 🔵 Blue dot on index finger
- 🟢 Green dot on middle finger
- **Green line connecting the two dots** (when scrolling)

### Console Messages

Watch for these messages in the console:

```
Jazz Hands: Scroll distance: 25.43 threshold: 30
```
This shows the distance between your fingers. It should be **less than 30** to activate scroll.

```
Jazz Hands: Scroll mode activated at Y: 245.67
```
This means scroll mode started successfully.

```
Jazz Hands: Scrolling deltaY: 5.23
```
This shows the scroll is working and how much you're scrolling.

```
Jazz Hands: Scroll mode deactivated
```
This means your fingers moved too far apart.

## Common Issues

### Issue 1: Fingers Too Far Apart

**Symptom**: No scroll messages in console, or distance > 30

**Solution**:
- Bring your index and middle fingers **closer together**
- Try touching them together
- The green line should appear between the dots

### Issue 2: Scroll Not Detected

**Symptom**: Distance is < 30 but no "Scroll mode activated" message

**Solution**:
- Make sure you're **not pinching** (thumb away from index finger)
- Pinch gesture has priority over scroll
- Keep thumb separated from other fingers

### Issue 3: Scroll Activates But Page Doesn't Move

**Symptom**: "Scrolling deltaY" messages but page doesn't scroll

**Solution**:
- Make sure the page is **scrollable** (has content below the fold)
- Try on a longer page
- Check if the page has scroll-blocking JavaScript

### Issue 4: Scroll Too Sensitive/Not Sensitive Enough

**Symptom**: Page scrolls too fast or too slow

**Solution**: Adjust settings in `src/HandTracker.ts`:

```typescript
// Line 18-19
private scrollThreshold: number = 30;     // Increase to allow fingers farther apart
private scrollSensitivity: number = 2;    // Increase for faster scroll, decrease for slower
```

Then rebuild: `npm run build`

## Testing Steps

### Step 1: Check Finger Detection
1. Show your hand to camera
2. Check console for distance messages
3. Bring fingers together until distance < 30

### Step 2: Activate Scroll Mode
1. Keep fingers together
2. Look for "Scroll mode activated" message
3. You should see the green line between dots

### Step 3: Test Scrolling
1. Move your hand up and down
2. Keep fingers together while moving
3. Watch for "Scrolling deltaY" messages
4. Page should scroll

### Step 4: Deactivate
1. Separate your fingers
2. Look for "Scroll mode deactivated" message
3. Green line should disappear

## Recommended Hand Position

```
     Index  Middle
       |      |
       🔵----🟢  <- Keep these close together
      /        \
     /          \
   👍            (other fingers)
  Thumb
  (keep away)
```

**Tips**:
- Hold index and middle fingers straight and parallel
- Touch them together or keep very close
- Keep thumb away from index finger
- Move your whole hand up/down, not just the fingers

## Advanced Debugging

### Check Landmark Detection

In console, you can check if all fingers are detected:

```javascript
// The extension tracks these landmarks:
// Thumb tip: landmark 4
// Index tip: landmark 8
// Middle tip: landmark 12
```

### Adjust Thresholds

If scroll still doesn't work, try increasing the threshold:

```typescript
// In src/HandTracker.ts, line 18
private scrollThreshold: number = 50; // Try 50 instead of 30
```

### Check Page Scrollability

Test if the page can scroll at all:
```javascript
// In browser console
window.scrollBy(0, 100); // Should scroll down
```

## Still Not Working?

If scroll gesture still doesn't work:

1. **Check console for errors** - Any red error messages?
2. **Try on a different page** - Some pages block scrolling
3. **Check hand visibility** - All three fingertips visible?
4. **Try different lighting** - Better lighting helps detection
5. **Share console output** - Copy/paste console messages for debugging

## Expected Behavior

When working correctly:
- ✅ Distance shows < 30 when fingers together
- ✅ "Scroll mode activated" appears
- ✅ Green line connects blue and green dots
- ✅ "Scrolling deltaY" messages appear when moving
- ✅ Page scrolls smoothly
- ✅ "Scroll mode deactivated" when fingers separate

