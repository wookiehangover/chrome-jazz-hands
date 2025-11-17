// Content script that injects hand tracking into any page
import { HandTracker } from './HandTracker';

let handTracker: HandTracker | null = null;
let isEnabled = false;

// Listen for messages via window events (since we're in MAIN world)
window.addEventListener('message', (event) => {
  // Only accept messages from same origin
  if (event.source !== window) return;

  if (event.data.type === 'JAZZ_HANDS_TOGGLE') {
    toggleHandTracking();
  }
});

// Also listen for keyboard shortcut directly
document.addEventListener('keydown', (event) => {
  // Cmd+Shift+H (Mac) or Ctrl+Shift+H (Windows/Linux)
  if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key === 'H') {
    event.preventDefault();
    toggleHandTracking();
  }
});

async function toggleHandTracking() {
  console.log('Jazz Hands: Toggle requested, current state:', isEnabled);

  if (isEnabled) {
    // Disable hand tracking
    if (handTracker) {
      handTracker.destroy();
      handTracker = null;
    }
    isEnabled = false;
    showNotification('Jazz Hands disabled');
    console.log('Jazz Hands: Hand tracking disabled');
  } else {
    // Enable hand tracking
    try {
      console.log('Jazz Hands: Starting initialization...');
      showNotification('Jazz Hands initializing...');
      handTracker = new HandTracker(10);
      await handTracker.initialize();
      isEnabled = true;
      showNotification('Jazz Hands enabled! Pinch to click.');
      console.log('Jazz Hands: Hand tracking enabled successfully');
    } catch (error) {
      console.error('Jazz Hands: Failed to initialize hand tracking:', error);
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      showNotification(`Jazz Hands failed: ${errorMsg}`);
      isEnabled = false;
      if (handTracker) {
        handTracker.destroy();
        handTracker = null;
      }
    }
  }

  // Log status
  console.log('Jazz Hands: Final status:', isEnabled ? 'enabled' : 'disabled');
}

function showNotification(message: string) {
  // Create a temporary notification element
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: rgba(0, 0, 0, 0.8);
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 14px;
    z-index: 2147483646;
    pointer-events: none;
    animation: fadeInOut 3s ease-in-out;
  `;

  // Add animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeInOut {
      0% { opacity: 0; transform: translateY(-10px); }
      10% { opacity: 1; transform: translateY(0); }
      90% { opacity: 1; transform: translateY(0); }
      100% { opacity: 0; transform: translateY(-10px); }
    }
  `;
  document.head.appendChild(style);

  document.body.appendChild(notification);

  // Remove after animation
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
    if (style.parentNode) {
      style.parentNode.removeChild(style);
    }
  }, 3000);
}

// Clean up on page unload
window.addEventListener('beforeunload', () => {
  if (handTracker) {
    handTracker.destroy();
  }
});

