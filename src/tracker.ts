// Tracker script that runs inside the iframe (extension context, has proper CSP)
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

let video: HTMLVideoElement;
let canvas: HTMLCanvasElement;
let handLandmarker: HandLandmarker | null = null;
let stream: MediaStream | null = null;
let animationFrameId: number | null = null;
let isColliding = false;
const collisionThreshold = 10;

async function initialize() {
  console.log('Jazz Hands (iframe): Initializing...');
  
  video = document.getElementById('video') as HTMLVideoElement;
  canvas = document.getElementById('canvas') as HTMLCanvasElement;

  // Get extension URL (we're running in extension context, so this works)
  const extensionUrl = chrome.runtime.getURL('');
  console.log('Jazz Hands (iframe): Extension URL:', extensionUrl);

  // Initialize MediaPipe
  console.log('Jazz Hands (iframe): Loading MediaPipe...');
  const vision = await FilesetResolver.forVisionTasks(
    `${extensionUrl}mediapipe/wasm`
  );

  handLandmarker = await HandLandmarker.createFromOptions(vision, {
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
  console.log('Jazz Hands (iframe): MediaPipe loaded');

  // Request camera
  console.log('Jazz Hands (iframe): Requesting camera...');
  stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 640, height: 480 },
  });
  console.log('Jazz Hands (iframe): Camera granted');

  video.srcObject = stream;

  await new Promise<void>((resolve) => {
    video.onloadedmetadata = async () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      await video.play();
      resolve();
    };
  });

  console.log('Jazz Hands (iframe): Starting frame processing');
  processFrame();
  
  // Notify parent that we're ready
  window.parent.postMessage({ type: 'JAZZ_HANDS_READY' }, '*');
}

function processFrame() {
  if (!video || !handLandmarker || !canvas) return;

  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    animationFrameId = requestAnimationFrame(processFrame);
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  try {
    const results = handLandmarker.detectForVideo(video, performance.now());

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);

    if (results.landmarks && results.landmarks.length > 0) {
      const landmarks = results.landmarks[0];

      const thumbTip = landmarks[4];
      const thumbX = thumbTip.x * canvas.width;
      const thumbY = thumbTip.y * canvas.height;

      const indexTip = landmarks[8];
      const indexX = indexTip.x * canvas.width;
      const indexY = indexTip.y * canvas.height;

      const distance = Math.sqrt(
        Math.pow(thumbX - indexX, 2) + Math.pow(thumbY - indexY, 2)
      );

      if (distance < collisionThreshold) {
        if (!isColliding) {
          isColliding = true;
          
          const midX = (thumbX + indexX) / 2;
          const midY = (thumbY + indexY) / 2;

          // Send click event to parent
          window.parent.postMessage({
            type: 'JAZZ_HANDS_CLICK',
            x: midX,
            y: midY,
            canvasWidth: canvas.width,
            canvasHeight: canvas.height
          }, '*');
        }
      } else {
        isColliding = false;
      }

      // Draw points
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(thumbX, thumbY, 10, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.arc(indexX, indexY, 10, 0, 2 * Math.PI);
      ctx.fill();
    }

    ctx.restore();
  } catch (err) {
    console.error('Jazz Hands (iframe): Frame processing error:', err);
  }

  animationFrameId = requestAnimationFrame(processFrame);
}

function cleanup() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
  }
  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
  }
  if (handLandmarker) {
    handLandmarker.close();
  }
}

// Listen for cleanup message from parent
window.addEventListener('message', (event) => {
  if (event.data.type === 'JAZZ_HANDS_CLEANUP') {
    cleanup();
  }
});

// Start initialization
initialize().catch((err) => {
  console.error('Jazz Hands (iframe): Initialization failed:', err);
  window.parent.postMessage({ type: 'JAZZ_HANDS_ERROR', error: err.message }, '*');
});

