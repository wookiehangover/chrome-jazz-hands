// Vanilla JS/TS version of the HandTracking component for Chrome extension
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export class HandTracker {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private container: HTMLDivElement | null = null;
  private handLandmarker: HandLandmarker | null = null;
  private stream: MediaStream | null = null;
  private animationFrameId: number | null = null;
  private isColliding: boolean = false;
  private collisionThreshold: number = 10;
  private mounted: boolean = true;
  private extensionUrl: string | null = null;

  // Scroll gesture tracking
  private isScrolling: boolean = false;
  private scrollThreshold: number = 20; // Distance threshold for two-finger detection (fingers should be together)
  private lastScrollY: number = 0;
  private scrollSensitivity: number = 5; // Multiplier for scroll speed (reduced from 8)
  private scrollVelocity: number = 0; // Current scroll velocity for momentum
  private scrollDamping: number = 0.92; // Momentum damping factor (0-1, higher = longer momentum)

  constructor(collisionThreshold: number = 10) {
    this.collisionThreshold = collisionThreshold;
  }

  private async getExtensionUrl(): Promise<string> {
    // Check if we already have it cached
    if (this.extensionUrl) {
      return this.extensionUrl;
    }

    // Check if it's already available from a previous event
    const existingUrl = (window as any).__JAZZ_HANDS_EXTENSION_URL__;
    if (existingUrl) {
      this.extensionUrl = existingUrl;
      return existingUrl;
    }

    // Check if it's in the data attribute (set by injector script)
    const dataUrl = document.documentElement.getAttribute('data-jazz-hands-extension-url');
    if (dataUrl) {
      this.extensionUrl = dataUrl;
      (window as any).__JAZZ_HANDS_EXTENSION_URL__ = dataUrl;
      console.log('Jazz Hands: Extension URL loaded from data attribute');
      return dataUrl;
    }

    // Wait for the custom event from the injector script (fallback)
    console.log('Jazz Hands: Waiting for extension URL event...');
    return new Promise<string>((resolve, reject) => {
      const timeout = setTimeout(() => {
        // One last check before timing out
        const finalCheck = document.documentElement.getAttribute('data-jazz-hands-extension-url');
        if (finalCheck) {
          this.extensionUrl = finalCheck;
          (window as any).__JAZZ_HANDS_EXTENSION_URL__ = finalCheck;
          resolve(finalCheck);
        } else {
          reject(new Error('Timeout waiting for extension URL from injector script. Make sure the extension is properly loaded.'));
        }
      }, 5000);

      const handler = (event: Event) => {
        const customEvent = event as CustomEvent;
        const url = customEvent.detail?.extensionUrl;
        if (url) {
          clearTimeout(timeout);
          this.extensionUrl = url;
          // Also store it globally for future use
          (window as any).__JAZZ_HANDS_EXTENSION_URL__ = url;
          window.removeEventListener('jazz-hands-extension-url', handler);
          console.log('Jazz Hands: Extension URL received via event');
          resolve(url);
        }
      };

      window.addEventListener('jazz-hands-extension-url', handler);
    });
  }

  async initialize(): Promise<void> {
    console.log('Jazz Hands: HandTracker.initialize() called');

    // Create container
    this.container = document.createElement('div');
    this.container.id = 'jazz-hands-container';
    this.container.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 2147483647;
    `;

    // Create video element (hidden)
    this.video = document.createElement('video');
    this.video.autoplay = true;
    this.video.playsInline = true;
    this.video.muted = true;
    this.video.style.cssText = `
      position: absolute;
      left: 0;
      top: 0;
      width: 640px;
      height: 480px;
      opacity: 0;
      z-index: -1;
    `;

    // Create canvas for rendering hand points
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    `;

    this.container.appendChild(this.video);
    this.container.appendChild(this.canvas);
    document.body.appendChild(this.container);
    console.log('Jazz Hands: DOM elements created and added to page');

    // Initialize MediaPipe using local files
    // Get the extension URL from the injector script
    console.log('Jazz Hands: Getting extension URL...');
    const extensionUrl = await this.getExtensionUrl();
    console.log('Jazz Hands: Extension URL:', extensionUrl);

    console.log('Jazz Hands: Loading MediaPipe vision tasks...');
    const vision = await FilesetResolver.forVisionTasks(
      `${extensionUrl}mediapipe/wasm`
    );
    console.log('Jazz Hands: MediaPipe vision tasks loaded');

    console.log('Jazz Hands: Creating HandLandmarker...');
    this.handLandmarker = await HandLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: `${extensionUrl}mediapipe/hand_landmarker.task`,
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: 1,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    console.log('Jazz Hands: HandLandmarker created successfully');

    // Access camera
    console.log('Jazz Hands: Requesting camera access...');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
      });
      console.log('Jazz Hands: Camera access granted!');
    } catch (err) {
      const error = err as Error;
      console.error('Jazz Hands: Camera access error:', error);
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        throw new Error('Camera permission denied. Please allow camera access and try again.');
      } else if (error.name === 'NotFoundError') {
        throw new Error('No camera found. Please connect a camera and try again.');
      } else {
        throw new Error(`Camera access failed: ${error.message}`);
      }
    }

    this.video.srcObject = this.stream;
    console.log('Jazz Hands: Video stream attached to video element');

    // Wait for video to be ready
    console.log('Jazz Hands: Waiting for video to be ready...');
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        console.error('Jazz Hands: Video loading timeout');
        reject(new Error('Video loading timeout'));
      }, 10000);

      this.video!.onloadedmetadata = async () => {
        try {
          console.log('Jazz Hands: Video metadata loaded');
          this.canvas!.width = this.video!.videoWidth;
          this.canvas!.height = this.video!.videoHeight;
          console.log('Jazz Hands: Canvas size set to', this.video!.videoWidth, 'x', this.video!.videoHeight);

          await this.video!.play();
          console.log('Jazz Hands: Video playing');

          if (this.video!.readyState >= 2) {
            clearTimeout(timeout);
            resolve();
          } else {
            this.video!.oncanplay = () => {
              console.log('Jazz Hands: Video can play');
              clearTimeout(timeout);
              resolve();
            };
          }
        } catch (err) {
          console.error('Jazz Hands: Error in video setup:', err);
          clearTimeout(timeout);
          reject(err);
        }
      };
    });

    // Start processing frames
    console.log('Jazz Hands: Starting frame processing');
    this.processFrame();
    console.log('Jazz Hands: Initialization complete!');
  }

  private processFrame = (): void => {
    if (!this.mounted || !this.video || !this.handLandmarker || !this.canvas) return;

    if (this.video.readyState < 2 || this.video.videoWidth === 0 || this.video.videoHeight === 0) {
      this.animationFrameId = requestAnimationFrame(this.processFrame);
      return;
    }

    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    try {
      const results = this.handLandmarker.detectForVideo(this.video, performance.now());

      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

      // Save context and apply mirror effect
      ctx.save();
      ctx.translate(this.canvas.width, 0);
      ctx.scale(-1, 1);

      if (results.landmarks && results.landmarks.length > 0) {
        const landmarks = results.landmarks[0];

        // Thumb tip (landmark 4)
        const thumbTip = landmarks[4];
        const thumbX = thumbTip.x * this.canvas.width;
        const thumbY = thumbTip.y * this.canvas.height;

        // Index finger tip (landmark 8)
        const indexTip = landmarks[8];
        const indexX = indexTip.x * this.canvas.width;
        const indexY = indexTip.y * this.canvas.height;

        // Middle finger tip (landmark 12)
        const middleTip = landmarks[12];
        const middleX = middleTip.x * this.canvas.width;
        const middleY = middleTip.y * this.canvas.height;

        // Check for pinch gesture (thumb + index)
        const pinchDistance = Math.sqrt(
          Math.pow(thumbX - indexX, 2) + Math.pow(thumbY - indexY, 2)
        );

        // Check for scroll gesture (index + middle close together)
        const scrollDistance = Math.sqrt(
          Math.pow(indexX - middleX, 2) + Math.pow(indexY - middleY, 2)
        );

        // Debug logging
        if (scrollDistance < this.scrollThreshold * 2) {
          console.log('Jazz Hands: Scroll distance:', scrollDistance.toFixed(2), 'threshold:', this.scrollThreshold);
        }

        // Prioritize pinch over scroll
        if (pinchDistance < this.collisionThreshold) {
          // Pinch gesture detected
          if (!this.isColliding) {
            this.isColliding = true;
            this.handleCollision(thumbX, thumbY, indexX, indexY);
          }
          this.isScrolling = false; // Cancel scroll if pinching
        } else {
          this.isColliding = false;

          // Check for scroll gesture (only if not pinching)
          if (scrollDistance < this.scrollThreshold) {
            // Two fingers close together - scroll mode
            const avgY = (indexY + middleY) / 2;

            if (!this.isScrolling) {
              // Start scrolling
              this.isScrolling = true;
              this.lastScrollY = avgY;
              this.scrollVelocity = 0; // Reset velocity when starting
              console.log('Jazz Hands: Scroll mode activated at Y:', avgY.toFixed(2));
            } else {
              // Continue scrolling
              const deltaY = avgY - this.lastScrollY;
              if (Math.abs(deltaY) > 1) { // Minimum movement threshold (reduced for better responsiveness)
                console.log('Jazz Hands: Scrolling deltaY:', deltaY.toFixed(2));
                this.handleScroll(deltaY);
                this.lastScrollY = avgY;
              } else {
                // Hand is still but fingers together - apply damping
                this.scrollVelocity *= 0.85; // Slow down faster when hand is still
              }
            }
          } else {
            if (this.isScrolling) {
              console.log('Jazz Hands: Scroll mode deactivated');
            }
            this.isScrolling = false;
          }
        }

        // Draw thumb point (red)
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(thumbX, thumbY, 10, 0, 2 * Math.PI);
        ctx.fill();

        // Draw index finger point (blue)
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(indexX, indexY, 10, 0, 2 * Math.PI);
        ctx.fill();

        // Draw middle finger point (green)
        ctx.fillStyle = '#10b981'; // green-500
        ctx.beginPath();
        ctx.arc(middleX, middleY, 10, 0, 2 * Math.PI);
        ctx.fill();

        // Draw line between index and middle when in scroll mode
        if (this.isScrolling) {
          ctx.strokeStyle = '#10b981'; // green
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(indexX, indexY);
          ctx.lineTo(middleX, middleY);
          ctx.stroke();
        }
      } else {
        // No hand detected - reset states
        this.isColliding = false;
        this.isScrolling = false;
      }

      ctx.restore();
    } catch (err) {
      console.error('Error processing frame:', err);
    }

    // Apply momentum scrolling
    this.applyMomentum();

    if (this.mounted) {
      this.animationFrameId = requestAnimationFrame(this.processFrame);
    }
  };

  private handleScroll(deltaY: number): void {
    // Update velocity based on hand movement
    // Negative deltaY means hand moved up -> scroll down
    // Positive deltaY means hand moved down -> scroll up
    const acceleration = -deltaY * this.scrollSensitivity;

    // Add to velocity (allows momentum to build up)
    this.scrollVelocity += acceleration;

    // Apply velocity to scroll
    window.scrollBy({
      top: this.scrollVelocity,
      behavior: 'auto'
    });

    console.log('Jazz Hands: Scrolling velocity:', this.scrollVelocity.toFixed(2), 'accel:', acceleration.toFixed(2));
  }

  private applyMomentum(): void {
    // Apply momentum scrolling when not actively scrolling
    if (!this.isScrolling && Math.abs(this.scrollVelocity) > 0.5) {
      // Continue scrolling with damping
      window.scrollBy({
        top: this.scrollVelocity,
        behavior: 'auto'
      });

      // Apply damping to slow down
      this.scrollVelocity *= this.scrollDamping;

      // Stop if velocity is very small
      if (Math.abs(this.scrollVelocity) < 0.5) {
        this.scrollVelocity = 0;
      }
    } else if (!this.isScrolling) {
      // Reset velocity when not scrolling
      this.scrollVelocity = 0;
    }
  }

  private handleCollision(thumbX: number, thumbY: number, indexX: number, indexY: number): void {
    // Calculate midpoint between thumb and index finger
    const midX = (thumbX + indexX) / 2;
    const midY = (thumbY + indexY) / 2;

    // Convert canvas coordinates to viewport coordinates
    const canvasRect = this.canvas!.getBoundingClientRect();
    const viewportX = canvasRect.left + (canvasRect.width - midX * (canvasRect.width / this.canvas!.width));
    const viewportY = canvasRect.top + (midY * (canvasRect.height / this.canvas!.height));

    // Temporarily enable pointer events to find the element
    this.container!.style.pointerEvents = 'none';
    const element = document.elementFromPoint(viewportX, viewportY);
    this.container!.style.pointerEvents = 'none';

    if (element) {
      // Trigger a click event
      const clickEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: viewportX,
        clientY: viewportY,
      });

      element.dispatchEvent(clickEvent);
      console.log('Jazz Hands: Clicked element', element);
    }
  }

  destroy(): void {
    this.mounted = false;

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.handLandmarker) {
      this.handLandmarker.close();
      this.handLandmarker = null;
    }

    if (this.video) {
      this.video.srcObject = null;
    }

    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
  }
}

