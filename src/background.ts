// Background service worker for handling keyboard shortcuts

chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-hand-tracking') {
    // Get the active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        // Execute script to send message to page
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: () => {
            window.postMessage({ type: 'JAZZ_HANDS_TOGGLE' }, '*');
          }
        });
      }
    });
  }
});

console.log('Jazz Hands background service worker loaded');

