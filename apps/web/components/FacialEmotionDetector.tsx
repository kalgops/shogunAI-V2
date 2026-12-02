'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { FaceEmotionDetector, EmotionDetectionResult, AvatarEmotion } from '@/services/faceEmotionDetector'

interface FacialEmotionDetectorProps {
  onEmotionDetected: (emotion: AvatarEmotion, confidence: number) => void
  isActive: boolean
  onStatusChange?: (status: string) => void
}

export default function FacialEmotionDetector({ 
  onEmotionDetected, 
  isActive,
  onStatusChange 
}: FacialEmotionDetectorProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const detectorRef = useRef<FaceEmotionDetector | null>(null)
  
  const [status, setStatus] = useState<string>('Initializing...')
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([])
  const [selectedCamera, setSelectedCamera] = useState<string>('')
  const [showVideo, setShowVideo] = useState<boolean>(true)
  const [permissionGranted, setPermissionGranted] = useState<boolean>(false)
  const [showPermissionModal, setShowPermissionModal] = useState<boolean>(true)

  const updateStatus = useCallback((newStatus: string) => {
    setStatus(newStatus)
    onStatusChange?.(newStatus)
  }, [onStatusChange])

  const handleEmotionUpdate = useCallback((result: EmotionDetectionResult) => {
    onEmotionDetected(result.avatarEmotion, result.confidence)
  }, [onEmotionDetected])

  // Request camera permission
  const requestCameraPermission = async () => {
    try {
      updateStatus('Requesting camera access...')
      setShowPermissionModal(false)

      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stream.getTracks().forEach(track => track.stop())

      setPermissionGranted(true)

      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = devices.filter(device => device.kind === 'videoinput')
      setCameras(videoDevices)

      if (videoDevices.length > 0) {
        setSelectedCamera(videoDevices[0].deviceId)
      }

      console.log(`📹 Found ${videoDevices.length} cameras`)
    } catch (error: any) {
      // Only log in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Camera permission error:', error);
      }
      
      // User-friendly error messages
      if (error.name === 'NotAllowedError') {
        updateStatus('Camera access denied. Please allow camera access.');
      } else if (error.name === 'NotFoundError') {
        updateStatus('No camera found. Please connect a camera.');
      } else if (error.name === 'NotReadableError') {
        updateStatus('Camera is being used by another application.');
      } else {
        updateStatus('Camera unavailable. Please try again.');
      }
      
      setShowPermissionModal(true);
    }
  }

  // Initialize detector
  useEffect(() => {
    if (!permissionGranted || !videoRef.current || !canvasRef.current || !selectedCamera) {
      return
    }

    const initDetector = async () => {
      try {
        updateStatus('Loading AI models...')
        
        detectorRef.current = new FaceEmotionDetector(handleEmotionUpdate)
        
        await detectorRef.current.initialize(
          videoRef.current!,
          canvasRef.current!,
          selectedCamera
        )
        
        updateStatus('Ready for detection')
      } catch (error: any) {
        // Silent logging in production
        if (process.env.NODE_ENV === 'development') {
          console.error('Detector initialization failed:', error);
        }
        
        // User-friendly message
        updateStatus('Unable to start. Please refresh the page.');
        
        // Try to recover after 3 seconds
        setTimeout(() => {
          updateStatus('Click "Start" to retry');
        }, 3000);
      }
    }

    initDetector()

    return () => {
      if (detectorRef.current) {
        detectorRef.current.cleanup()
      }
    }
  }, [permissionGranted, selectedCamera, handleEmotionUpdate, updateStatus])

  // Control detection based on isActive prop
  useEffect(() => {
    if (!detectorRef.current || !detectorRef.current.ready) return

    if (isActive && !detectorRef.current.detecting) {
      detectorRef.current.startDetectionLoop()
      updateStatus('Detecting emotions...')
    } else if (!isActive && detectorRef.current.detecting) {
      detectorRef.current.stopDetectionLoop()
      updateStatus('Detection paused')
    }
  }, [isActive, updateStatus])

  const handleCameraChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCamera(event.target.value)
    if (detectorRef.current) {
      detectorRef.current.cleanup()
    }
  }

  return (
    <div className="relative">
      {/* Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md text-center shadow-2xl">
            <div className="text-6xl mb-4">📹</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Camera Access Required</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              This feature uses your camera to detect facial expressions and sync them with the avatar.
              <br /><br />
              <strong>Privacy:</strong> All processing happens locally in your browser.
            </p>
            <button
              onClick={requestCameraPermission}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-bold rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-lg"
            >
              🎥 Allow Camera Access
            </button>
          </div>
        </div>
      )}

      {/* Main Video Container */}
      {permissionGranted && (
        <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4 border border-white/20">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-white font-bold">📹 Facial Emotion Detection</h3>
            <button
              onClick={() => setShowVideo(!showVideo)}
              className="px-3 py-1 bg-white/20 text-white rounded hover:bg-white/30 text-sm"
            >
              {showVideo ? '👁️ Hide' : '👁️ Show'}
            </button>
          </div>

          {/* Camera Selection */}
          {cameras.length > 1 && (
            <div className="mb-3">
              <select
                value={selectedCamera}
                onChange={handleCameraChange}
                className="w-full px-3 py-2 bg-white/20 text-white rounded border border-white/30"
              >
                {cameras.map((camera, index) => (
                  <option key={camera.deviceId} value={camera.deviceId} className="text-black">
                    {camera.label || `Camera ${index + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status */}
          <div className="mb-3 text-center">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
              status.includes('Detecting') ? 'bg-green-500 text-white' :
              status.includes('Ready') ? 'bg-blue-500 text-white' :
              status.includes('failed') || status.includes('denied') ? 'bg-red-500 text-white' :
              'bg-yellow-500 text-white'
            }`}>
              {status}
            </span>
          </div>

          {/* Video Feed */}
          {showVideo && (
            <div className="relative rounded-lg overflow-hidden bg-black">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-auto"
                style={{ maxHeight: '300px' }}
              />
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
            </div>
          )}

          {/* Instructions */}
          <div className="mt-3 text-xs text-purple-200 text-center">
            {isActive ? '🟢 Active - Your expressions control the avatar' : '⏸️ Paused - Start typing to activate'}
          </div>
        </div>
      )}
    </div>
  )
}
