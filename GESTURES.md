# Hand Gestures Guide

Jazz Hands supports two main gestures for controlling your browser with hand movements.

## Visual Feedback

When hand tracking is active, you'll see colored dots on your fingertips:

- 🔴 **Red dot** = Thumb tip
- 🔵 **Blue dot** = Index finger tip  
- 🟢 **Green dot** = Middle finger tip

## Gesture 1: Pinch to Click 👆

**How to perform**:
1. Show your hand to the camera
2. Bring your thumb and index finger together
3. When they're close enough (< 10 pixels), a click is triggered

**What it does**:
- Clicks on the element at the pinch position
- Works on buttons, links, and any clickable element
- One-time click per pinch (release and pinch again for another click)

**Tips**:
- Position your hand so the pinch point is over the element you want to click
- You'll see the red and blue dots get very close together
- The click happens when the dots touch
- Keep your hand steady for accurate clicking

**Use cases**:
- Clicking buttons
- Following links
- Selecting items
- Interacting with UI elements

---

## Gesture 2: Two-Finger Scroll 📜

**How to perform**:
1. Show your hand to the camera
2. **Touch your index and middle fingers together** (< 20 pixels)
3. Move your hand up or down while keeping fingers together
4. The page scrolls with momentum in response to your hand movement

**What it does**:
- Scrolls the page with **momentum-based physics**
- Swipe up → page scrolls down (and continues with momentum)
- Swipe down → page scrolls up (and continues with momentum)
- Faster hand movements = more momentum
- Scroll continues after you stop moving (like flicking on a phone)
- Gradually slows down with damping

**Tips**:
- **Touch your fingers together** - They should be very close or touching
- You'll see the blue and green dots very close with a green line connecting them
- Move your whole hand up/down, not just the fingers
- **Quick flicks** create more momentum (like flicking on a phone)
- **Slow movements** for precise control
- Separate your fingers to stop scrolling (momentum will continue briefly)

**Use cases**:
- Reading long articles
- Browsing social media feeds
- Navigating long pages
- Hands-free scrolling while eating/drinking

---

## Gesture Priority

If both gestures are detected simultaneously, **pinch takes priority**:
- Pinch (thumb + index) overrides scroll
- This prevents accidental scrolling while clicking

---

## Configuration

Current settings (can be modified in `src/HandTracker.ts`):

```typescript
collisionThreshold: 10      // Pinch detection distance (pixels)
scrollThreshold: 20         // Scroll detection distance (pixels) - fingers should be together
scrollSensitivity: 8        // Scroll acceleration multiplier - higher = more momentum
scrollDamping: 0.92         // Momentum damping (0-1) - higher = longer momentum
```

---

## Troubleshooting

### Pinch not working
- Make sure thumb and index finger are very close together
- Check that red and blue dots are visible
- Try pinching more firmly
- Ensure good lighting

### Scroll not working
- Keep index and middle fingers close together
- Check that blue and green dots are close
- Move your whole hand, not just fingers
- Make sure you're not also pinching (pinch overrides scroll)

### Accidental scrolling while trying to click
- This shouldn't happen - pinch has priority
- If it does, try pinching more firmly
- Make sure thumb is involved in the gesture

### Scroll too fast/slow
- Adjust `scrollSensitivity` in the code
- Higher number = faster scrolling
- Lower number = slower scrolling

---

## Advanced Tips

### Precision Clicking
- Move slowly when positioning for a click
- Use small, controlled pinch movements
- Keep your hand at a comfortable distance from camera

### Smooth Scrolling
- Use consistent, fluid hand movements
- Don't jerk or move too quickly
- Practice maintaining finger distance while moving

### Switching Between Gestures
- Release pinch completely before scrolling
- Separate scroll fingers before pinching
- Give a brief pause between gestures

---

## Future Gesture Ideas

Potential gestures that could be added:
- ✋ Open palm = Stop/Pause
- 👍 Thumbs up = Page up
- 👎 Thumbs down = Page down
- ✌️ Peace sign = Back button
- 🤘 Rock sign = Forward button
- 👌 OK sign = Refresh page

Want to add a gesture? Edit `src/HandTracker.ts` and add detection logic in the `processFrame` method!

