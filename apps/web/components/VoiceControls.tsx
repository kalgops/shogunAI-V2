'use client'

import { useState, useRef, useEffect } from 'react'

interface VoiceControlsProps {
  onTranscript?: (text: string) => void
  onSpeaking?: (isSpeaking: boolean) => void
  apiUrl?: string
}

export default function VoiceControls({ 
  onTranscript, 
  onSpeaking,
  apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
}: VoiceControlsProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript
        if (onTranscript) onTranscript(text)
        setIsListening(false)
      }

      recognitionRef.current.onerror = (event: any) => {
        // User-friendly error messages
        let errorMsg = 'Voice input unavailable';
        
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          errorMsg = 'Microphone access denied';
        } else if (event.error === 'no-speech') {
          errorMsg = 'No speech detected. Please try again.';
        } else if (event.error === 'network') {
          errorMsg = 'Network error. Please check your connection.';
        }
        
        setError(errorMsg);
        setIsListening(false);
        
        // Auto-clear error after 5 seconds
        setTimeout(() => setError(null), 5000);
      }

      recognitionRef.current.onend = () => setIsListening(false)
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop()
    }
  }, [onTranscript])

  const startListening = () => {
    setError(null)
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start()
        setIsListening(true)
      } catch (err: any) {
        // Silently handle already started error
        if (err.message && err.message.includes('already started')) {
          setIsListening(true);
        } else {
          setError('Voice input unavailable. Please try again.');
          setTimeout(() => setError(null), 5000);
        }
      }
    } else {
      setError('Voice input not supported in this browser');
      setTimeout(() => setError(null), 5000);
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={isListening ? stopListening : startListening}
        className={`p-2 rounded-lg transition-all ${
          isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500 hover:bg-blue-600'
        } text-white`}
        title={isListening ? 'Stop listening' : 'Start listening'}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button>
      {isListening && (
        <span className="text-xs text-red-500 flex items-center gap-1">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          Listening...
        </span>
      )}
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  )
}
