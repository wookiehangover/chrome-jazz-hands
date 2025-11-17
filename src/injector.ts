// Injector script that runs in ISOLATED world
// This script has access to chrome APIs and passes the extension URL to MAIN world

// Store the extension URL in a way that's accessible to MAIN world
// We'll use a data attribute on the document element (CSP-safe)
const extensionUrl = chrome.runtime.getURL('');

// Store in a data attribute (CSP-safe, no inline script needed)
document.documentElement.setAttribute('data-jazz-hands-extension-url', extensionUrl);

// Also dispatch event for immediate listeners
window.dispatchEvent(new CustomEvent('jazz-hands-extension-url', {
  detail: { extensionUrl }
}));

console.log('Jazz Hands: Injector loaded, extension URL stored and dispatched');

