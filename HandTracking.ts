import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface HandTrackingProps {
  /**
   * Whether to show the hand tracking overlay (canvas with hand points)
   * @default true
   */
  showOverlay?: boolean;
  /**
   * Whether to show the instructions overlay
   * @default true
   */
  showInstructions?: boolean;
  /**
   * Collision threshold in pixels
   * @default 10
   */
  collisionThreshold?: number;
  /**
   * Callback when a collision is detected and a click is triggered
   */
  onCollisionClick?: (element: Element | null, x: number, y: number) => void;
  /**
   * Children to render behind the hand tracking overlay
   */
  children?: React.ReactNode;
  /**
   * Additional className for the container
   */
  className?: string;
}

/**
 * HandTracking - A reusable component that tracks hand gestures and triggers clicks on underlying elements
 * 
 * When thumb and index finger collide (pinch gesture), it uses elementFromPoint to find
 * the element at that position and triggers a click event on it.
 * 
 * @example
 * ```tsx
 * <HandTracking>
 *   <div>
 *     <button>Click me with hand tracking!</button>
 *   </div>
 * </HandTracking>
 * ```
 */
export function HandTracking({
  showOverlay = true,
  showInstructions = true,
  collisionThreshold = 10,
  onCollisionClick,
  children,
  className = '',
}: HandTrackingProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isCollidingRef = useRef<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initializeHandTracking = async () => {
      try {
        if (!mounted) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const container = containerRef.current;

        if (!video || !canvas || !container) {
          throw new Error('Video, canvas, or container element not found');
        }

        // Initialize MediaPipe Tasks Vision
        const vision = await FilesetResolver.forVisionTasks(
          '/mediapipe/wasm'
        );

        // Create HandLandmarker
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: '/mediapipe/hand_landmarker.task',
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
          minHandDetectionConfidence: 0.5,
          minHandPresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });

        handLandmarkerRef.current = handLandmarker;

        // Access camera
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
        });

        if (!mounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        video.srcObject = stream;

        // Wait for video to be fully loaded and playing
        await new Promise<void>((resolve, reject) => {
          const timeout = setTimeout(() => {
            reject(new Error('Video loading timeout'));
          }, 10000);

          video.onloadedmetadata = async () => {
            try {
              // Set canvas size to match actual video dimensions
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;

              // Start playing the video
              await video.play();

              // Wait for video to actually start playing
              if (video.readyState >= 2) {
                clearTimeout(timeout);
                resolve();
              } else {
                video.oncanplay = () => {
                  clearTimeout(timeout);
                  resolve();
                };
              }
            } catch (err) {
              clearTimeout(timeout);
              reject(err);
            }
          };
        });

        // Process video frames
        let lastVideoTime = -1;
        const processFrame = () => {
          if (!mounted || !video || !handLandmarker) return;

          // Ensure video is ready before processing
          if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
            animationFrameRef.current = requestAnimationFrame(processFrame);
            return;
          }

          // Only process if video time has changed
          const currentTime = video.currentTime;
          if (currentTime !== lastVideoTime) {
            lastVideoTime = currentTime;

            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            try {
              // Detect hand landmarks
              const results = handLandmarker.detectForVideo(video, performance.now());

              // Clear canvas before applying transform
              ctx.clearRect(0, 0, canvas.width, canvas.height);

              // Save context state and apply horizontal flip transform for mirror effect
              ctx.save();
              ctx.translate(canvas.width, 0);
              ctx.scale(-1, 1);

              // Draw thumb and index finger points
              if (results.landmarks && results.landmarks.length > 0) {
                const landmarks = results.landmarks[0];

                // Thumb tip (landmark 4)
                const thumbTip = landmarks[4];
                const thumbX = thumbTip.x * canvas.width;
                const thumbY = thumbTip.y * canvas.height;

                // Index finger tip (landmark 8)
                const indexTip = landmarks[8];
                const indexX = indexTip.x * canvas.width;
                const indexY = indexTip.y * canvas.height;

                // Collision detection
                const distance = Math.sqrt(
                  Math.pow(thumbX - indexX, 2) + Math.pow(thumbY - indexY, 2)
                );

                if (distance < collisionThreshold) {
                  if (!isCollidingRef.current) {
                    isCollidingRef.current = true;
                    
                    // Calculate midpoint between thumb and index finger (in canvas coordinates)
                    const midX = (thumbX + indexX) / 2;
                    const midY = (thumbY + indexY) / 2;
                    
                    // Convert canvas coordinates to viewport coordinates
                    // Account for the horizontal flip (mirror effect)
                    const canvasRect = canvas.getBoundingClientRect();
                    const viewportX = canvasRect.left + (canvasRect.width - midX * (canvasRect.width / canvas.width));
                    const viewportY = canvasRect.top + (midY * (canvasRect.height / canvas.height));
                    
                    // Use elementFromPoint to find the element at the collision point
                    const element = document.elementFromPoint(viewportX, viewportY);
                    
                    if (element) {
                      // Trigger a click event on the element
                      const clickEvent = new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                        view: window,
                        clientX: viewportX,
                        clientY: viewportY,
                      });
                      
                      element.dispatchEvent(clickEvent);
                      
                      // Call optional callback
                      if (onCollisionClick) {
                        onCollisionClick(element, viewportX, viewportY);
                      }
                    } else {
                      // Call callback even if no element found
                      if (onCollisionClick) {
                        onCollisionClick(null, viewportX, viewportY);
                      }
                    }
                  }
                } else {
                  isCollidingRef.current = false;
                }

                // Draw thumb point (red) with shadow for smoother appearance
                if (showOverlay) {
                  // ctx.shadowBlur = 4;
                  // ctx.shadowColor = 'rgba(239, 68, 68, 0.5)';
                  ctx.fillStyle = '#ef4444'; // red-500
                  ctx.beginPath();
                  ctx.arc(thumbX, thumbY, 10, 0, 2 * Math.PI);
                  ctx.fill();

                  // Draw index finger point (blue) with shadow for smoother appearance
                  // ctx.shadowColor = 'rgba(59, 130, 246, 0.5)';
                  ctx.fillStyle = '#3b82f6'; // blue-500
                  ctx.beginPath();
                  ctx.arc(indexX, indexY, 10, 0, 2 * Math.PI);
                  ctx.fill();

                  // Reset shadow
                  ctx.shadowBlur = 0;
                }
              }

              // Restore context state
              ctx.restore();
            } catch (err) {
              console.error('Error processing frame:', err);
            }
          }

          if (mounted) {
            animationFrameRef.current = requestAnimationFrame(processFrame);
          }
        };

        // Start processing frames
        setIsLoading(false);
        processFrame();
      } catch (err) {
        if (mounted) {
          const errorMessage =
            err instanceof Error ? err.message : 'Failed to initialize hand tracking';
          setError(errorMessage);
          setIsLoading(false);
          console.error('Hand tracking initialization error:', err);
        }
      }
    };

    initializeHandTracking();

    return () => {
      mounted = false;

      // Stop animation frame
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      // Stop camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      // Close MediaPipe HandLandmarker instance
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
        handLandmarkerRef.current = null;
      }

      // Clear video source
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [showOverlay, collisionThreshold, onCollisionClick]);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full overflow-hidden ${className}`}
    >
      {/* Render children */}
      {children}

      {/* Hidden video element for camera feed */}
      <video
        ref={videoRef}
        className="absolute left-0 top-0 -z-10 opacity-0"
        autoPlay
        playsInline
        muted
        style={{ width: '640px', height: '480px' }}
      />

      {/* Canvas for rendering hand points - only visible if showOverlay is true */}
      {showOverlay && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ display: 'block' }}
        />
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="text-white text-xl">Loading hand tracking...</div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="text-center text-white">
            <div className="mb-4 text-xl font-semibold">Error</div>
            <div className="mb-4">{error}</div>
            <div className="text-sm text-gray-400">
              Please ensure your camera is connected and permissions are granted.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

