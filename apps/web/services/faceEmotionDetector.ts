import * as faceapi from 'face-api.js';

const MODEL_URL = '/models';
const DETECTION_INTERVAL_MS = 100;
const EMOTION_SENSITIVITY_THRESHOLD = 0.15;
const NEUTRAL_SUPPRESSION_FACTOR = 0.7;

export type FacialEmotion = 'neutral' | 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised';
export type AvatarEmotion = 'idle' | 'happy' | 'sad' | 'thinking' | 'excited' | 'surprised';

export interface EmotionDetectionResult {
  emotion: FacialEmotion;
  confidence: number;
  avatarEmotion: AvatarEmotion;
  allScores: Record<string, number>;
}

export class FaceEmotionDetector {
  private video: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private isReady: boolean = false;
  private isDetecting: boolean = false;
  private detectionTimer: NodeJS.Timeout | null = null;
  private emotionHistory: Record<string, any> = {};
  private emotionBuffer: FacialEmotion[] = [];
  private lastValidEmotion: FacialEmotion = 'neutral';
  private updateCallback: (result: EmotionDetectionResult) => void;

  constructor(updateCallback: (result: EmotionDetectionResult) => void) {
    this.updateCallback = updateCallback;
  }

  async initialize(videoElement: HTMLVideoElement, canvasElement: HTMLCanvasElement, cameraDeviceId?: string): Promise<void> {
    if (this.isReady) return;

    this.video = videoElement;
    this.canvas = canvasElement;

    try {
      console.log('🔄 Loading face-api.js models...');
      
      // Load Models
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);

      console.log('✅ Models loaded successfully');

      // Camera constraints
      const videoConstraints: MediaTrackConstraints = {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 30 }
      };

      if (cameraDeviceId) {
        videoConstraints.deviceId = { exact: cameraDeviceId };
      }

      // Start Camera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints
      });
      this.video.srcObject = stream;

      // Wait for video to be ready
      await new Promise<void>((resolve) => {
        if (this.video) {
          this.video.onloadedmetadata = () => resolve();
        }
      });

      this.isReady = true;
      console.log('✅ Face emotion detector initialized');

    } catch (error) {
      console.error('❌ Initialization failed:', error);
      this.isReady = false;
      throw error;
    }
  }

  startDetectionLoop(): void {
    if (!this.isReady || this.isDetecting || !this.video || !this.canvas) {
      console.warn('Cannot start detection: not ready or already detecting');
      return;
    }

    this.isDetecting = true;
    console.log('🚀 Starting facial emotion detection loop');

    this.detectionTimer = setInterval(() => {
      this.detectEmotion();
    }, DETECTION_INTERVAL_MS);
  }

  stopDetectionLoop(): void {
    if (!this.isDetecting) return;

    if (this.detectionTimer) {
      clearInterval(this.detectionTimer);
      this.detectionTimer = null;
    }
    this.isDetecting = false;
    console.log('⏸️ Facial emotion detection paused');
  }

  private async detectEmotion(): Promise<void> {
    if (!this.video || !this.canvas || !this.isReady) return;

    try {
      if (this.video.videoWidth === 0 || this.video.videoHeight === 0) {
        return;
      }

      // Set canvas dimensions
      this.canvas.width = this.video.videoWidth;
      this.canvas.height = this.video.videoHeight;

      const context = this.canvas.getContext('2d');
      if (!context) return;

      // Detect face and expressions
      const detections = await faceapi.detectSingleFace(
        this.video,
        new faceapi.TinyFaceDetectorOptions({
          inputSize: 512,
          scoreThreshold: 0.2
        })
      )
        .withFaceLandmarks()
        .withFaceExpressions();

      // Clear canvas
      context.clearRect(0, 0, this.canvas.width, this.canvas.height);

      if (detections && detections.expressions) {
        const expressions = detections.expressions;

        // Apply neutral suppression
        const adjustedExpressions: Record<string, number> = { ...expressions };
        adjustedExpressions.neutral *= NEUTRAL_SUPPRESSION_FACTOR;

        // Boost subtle emotions
        Object.keys(adjustedExpressions).forEach(emotion => {
          if (emotion !== 'neutral' && adjustedExpressions[emotion] > EMOTION_SENSITIVITY_THRESHOLD) {
            adjustedExpressions[emotion] *= 1.3;
          }
        });

        // Get dominant emotion
        let dominantEmotion = Object.keys(adjustedExpressions).reduce((a, b) =>
          adjustedExpressions[a] > adjustedExpressions[b] ? a : b
        ) as FacialEmotion;

        // Emotion smoothing
        this.emotionBuffer.push(dominantEmotion);
        if (this.emotionBuffer.length > 5) {
          this.emotionBuffer.shift();
        }

        // Smart emotion selection
        const emotionCounts: Record<string, number> = {};
        this.emotionBuffer.forEach(emotion => {
          emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
        });

        const nonNeutralEmotions = Object.keys(emotionCounts).filter(e => e !== 'neutral');
        if (nonNeutralEmotions.length > 0 && emotionCounts[dominantEmotion] >= 2) {
          const bestNonNeutral = nonNeutralEmotions.reduce((a, b) =>
            emotionCounts[a] > emotionCounts[b] ? a : b
          ) as FacialEmotion;

          if (emotionCounts[bestNonNeutral] >= 2 || adjustedExpressions[bestNonNeutral] > 0.3) {
            dominantEmotion = bestNonNeutral;
            this.lastValidEmotion = bestNonNeutral;
          }
        }

        // Map to avatar emotion
        const avatarEmotion = this.mapToAvatarEmotion(dominantEmotion);
        const confidence = adjustedExpressions[dominantEmotion];

        // Draw detections
        const displaySize = { width: this.canvas.width, height: this.canvas.height };
        const resizedDetections = faceapi.resizeResults(detections, displaySize);

        faceapi.draw.drawDetections(this.canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(this.canvas, resizedDetections);

        // Draw emotion label
        const box = resizedDetections.detection.box;
        context.strokeStyle = '#00ff00';
        context.lineWidth = 2;
        context.strokeRect(box.x, box.y, box.width, box.height);

        context.fillStyle = 'rgba(0, 255, 0, 0.8)';
        context.fillRect(box.x, box.y - 30, 200, 25);

        context.fillStyle = 'black';
        context.font = 'bold 14px Arial';
        context.fillText(
          `${dominantEmotion.toUpperCase()} (${(confidence * 100).toFixed(1)}%)`,
          box.x + 5,
          box.y - 10
        );

        // Store in history
        const timestamp = new Date().toISOString();
        this.emotionHistory[timestamp] = {
          emotion: dominantEmotion,
          avatarEmotion,
          confidence,
          allScores: adjustedExpressions
        };

        // Callback with result
        this.updateCallback({
          emotion: dominantEmotion,
          confidence,
          avatarEmotion,
          allScores: adjustedExpressions
        });
      }
    } catch (error) {
      console.error('Detection error:', error);
    }
  }

  private mapToAvatarEmotion(facialEmotion: FacialEmotion): AvatarEmotion {
    const mapping: Record<FacialEmotion, AvatarEmotion> = {
      'neutral': 'idle',
      'happy': 'happy',
      'sad': 'sad',
      'angry': 'thinking',
      'fearful': 'surprised',
      'disgusted': 'sad',
      'surprised': 'surprised'
    };
    return mapping[facialEmotion] || 'idle';
  }

  getHistory(): Record<string, any> {
    return this.emotionHistory;
  }

  clearEmotionBuffer(): void {
    this.emotionBuffer = [];
    this.lastValidEmotion = 'neutral';
  }

  cleanup(): void {
    this.stopDetectionLoop();
    if (this.video && this.video.srcObject) {
      const stream = this.video.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  }

  get ready(): boolean {
    return this.isReady;
  }

  get detecting(): boolean {
    return this.isDetecting;
  }
}
