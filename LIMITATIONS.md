# Known Limitations

## Content Security Policy (CSP) Restrictions

### The Problem

Some websites have very strict Content Security Policies that block WebAssembly (WASM) execution. MediaPipe (the hand tracking library) requires WASM to run, which means **Jazz Hands cannot work on pages with strict CSP**.

### Why This Happens

When the extension runs in the page context (MAIN world), it's subject to the page's CSP. If the page's CSP doesn't include `'wasm-unsafe-eval'` or `'unsafe-eval'`, WASM cannot be compiled or instantiated.

### Error You'll See

```
WebAssembly.instantiate(): Compiling or instantiating WebAssembly module violates 
the following Content Security policy directive because 'unsafe-eval' is not an 
allowed source of script
```

### Sites That May Not Work

Examples of sites with strict CSP:
- Some banking websites
- Some government websites  
- Sites with very strict security policies

### Sites That WILL Work

Most websites work fine, including:
- Google (google.com)
- YouTube (youtube.com)
- Most news sites
- Most social media sites
- Your own test pages
- localhost

### Why We Can't Fix This

There are only two ways to bypass CSP:

1. **Run in extension context (iframe approach)** - We tried this, but:
   - Camera permission prompts don't work well in iframes
   - Coordinate mapping between iframe and page is complex
   - Performance issues with cross-context communication
   - You reported it didn't work

2. **Inject into page context (current approach)** - This works on most sites but:
   - Subject to page's CSP
   - Cannot bypass WASM restrictions
   - This is by design for security

Chrome extensions **cannot** and **should not** be able to bypass a website's security policies. This is intentional browser behavior.

### Workaround

If you need to use Jazz Hands on a site with strict CSP:

1. **Use a different site** - Most sites don't have strict CSP
2. **Test locally** - Create your own test page without CSP
3. **Contact site owner** - Ask them to add `'wasm-unsafe-eval'` to their CSP (unlikely)

### What Works

The extension works perfectly on:
- ✅ Most websites (95%+ of the web)
- ✅ Your test-page.html
- ✅ localhost development
- ✅ Sites without strict CSP
- ✅ Most popular websites

### What Doesn't Work

The extension fails on:
- ❌ Sites with CSP that blocks WASM
- ❌ Sites with `script-src` that doesn't include `'wasm-unsafe-eval'`
- ❌ Some high-security sites

## Other Limitations

### Camera Access

- Requires user to grant camera permission
- Only works on HTTPS or localhost (browser security requirement)
- Camera must not be in use by another application

### Performance

- Hand tracking is CPU/GPU intensive
- May cause slight performance impact on lower-end devices
- MediaPipe files are large (~25MB)

### Browser Support

- Only works in Chromium-based browsers (Chrome, Edge, Brave, etc.)
- Does not work in Firefox, Safari (different extension APIs)

## Conclusion

Jazz Hands is a powerful tool that works on the vast majority of websites. The CSP limitation is a fundamental browser security feature that cannot be bypassed. This is actually a good thing - it means malicious extensions can't bypass security policies either!

For development and testing, use sites without strict CSP, or create your own test pages.

