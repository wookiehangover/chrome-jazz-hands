# Momentum-Based Scrolling

The scroll gesture now uses **momentum-based physics** for a more natural, phone-like scrolling experience!

## What Changed

### Before (1:1 Motion)
- Hand movement directly controlled scroll position
- Stop moving = stop scrolling immediately
- Required continuous hand movement to scroll long distances
- Felt mechanical and tiring

### After (Momentum-Based)
- Hand movement builds up **velocity**
- Quick flicks create momentum that continues after you stop
- Gradually slows down with damping (like friction)
- Feels natural and fluid, like scrolling on a phone
- Less hand movement needed for long scrolls

## How It Works

### Physics Model

```
Velocity = Previous Velocity + (Hand Movement × Sensitivity)
Scroll Amount = Velocity
Velocity = Velocity × Damping (when not moving)
```

### Parameters

- **scrollSensitivity: 8** - How much hand movement affects velocity (higher = more responsive)
- **scrollDamping: 0.92** - How quickly momentum slows down (0-1, higher = longer momentum)
- **scrollThreshold: 20** - Fingers must be this close together (pixels)

## Usage Tips

### For Quick Scrolling
1. Touch index and middle fingers together
2. **Flick your hand** up or down quickly
3. Release or keep fingers together
4. Page continues scrolling with momentum
5. Gradually slows down and stops

### For Precise Control
1. Touch fingers together
2. Move hand **slowly and steadily**
3. Small movements = small velocity = precise control
4. Stop moving to let momentum dissipate

### To Stop Scrolling
1. **Separate your fingers** - momentum continues briefly then stops
2. **Move hand opposite direction** - builds opposite velocity to slow down
3. **Keep hand still** - velocity dampens naturally

## Visual Feedback

When scrolling:
- 🔵 Blue dot = Index finger
- 🟢 Green dot = Middle finger
- **Green line** connecting them = Scroll mode active
- Line appears when fingers are < 20 pixels apart

## Console Output

Watch the console to see the physics in action:

```
Jazz Hands: Scroll distance: 15.23 threshold: 20
Jazz Hands: Scroll mode activated at Y: 245.67
Jazz Hands: Scrolling velocity: 24.56 accel: 8.32
Jazz Hands: Scrolling velocity: 22.60 accel: 0.00  <- Momentum continuing
Jazz Hands: Scrolling velocity: 20.79 accel: 0.00  <- Damping applied
Jazz Hands: Scroll mode deactivated
```

## Tuning the Feel

Want to adjust how scrolling feels? Edit `src/HandTracker.ts`:

### More Momentum (longer coasting)
```typescript
private scrollDamping: number = 0.95; // Higher = longer momentum (was 0.92)
```

### Less Momentum (stops quicker)
```typescript
private scrollDamping: number = 0.85; // Lower = stops faster (was 0.92)
```

### More Sensitive (faster acceleration)
```typescript
private scrollSensitivity: number = 12; // Higher = more responsive (was 8)
```

### Less Sensitive (slower, more control)
```typescript
private scrollSensitivity: number = 5; // Lower = more precise (was 8)
```

### Looser Finger Detection
```typescript
private scrollThreshold: number = 30; // Higher = fingers can be farther apart (was 20)
```

### Stricter Finger Detection
```typescript
private scrollThreshold: number = 15; // Lower = fingers must be closer (was 20)
```

After changing values, rebuild:
```bash
npm run build
```

## Comparison to Other Scroll Methods

### Mouse Wheel
- Discrete steps
- No momentum
- Precise but slow for long distances

### Trackpad Two-Finger Scroll
- Momentum-based ✓
- Requires physical contact
- Limited by trackpad size

### Phone Flick Scroll
- Momentum-based ✓
- Natural and intuitive ✓
- **Jazz Hands is similar to this!**

### Jazz Hands Scroll
- Momentum-based ✓
- Natural and intuitive ✓
- Hands-free! ✓
- Works from across the room ✓

## Technical Details

### Velocity Accumulation
Each frame, hand movement is converted to acceleration and added to velocity:
```typescript
const acceleration = -deltaY * scrollSensitivity;
scrollVelocity += acceleration;
```

### Momentum Application
Every frame, even when not moving:
```typescript
window.scrollBy({ top: scrollVelocity });
scrollVelocity *= scrollDamping; // Apply friction
```

### Damping When Still
If hand is still but fingers together, extra damping is applied:
```typescript
scrollVelocity *= 0.85; // Faster slowdown when hand is still
```

This prevents infinite scrolling and gives better control.

## Benefits

✅ **More natural** - Feels like phone scrolling
✅ **Less effort** - Quick flicks scroll far
✅ **Better control** - Slow movements for precision
✅ **More fun** - Satisfying momentum physics
✅ **Less tiring** - Don't need to keep hand moving

Enjoy the new momentum-based scrolling! 🚀

