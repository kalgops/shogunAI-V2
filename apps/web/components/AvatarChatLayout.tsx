"use client";

import AvatarCanvas from "./AvatarCanvas";
import ThemeToggle from "./ThemeToggle";
import HamburgerMenu from "./HamburgerMenu";
import FacialEmotionDetector from "./FacialEmotionDetector";
import VoiceControls from "./VoiceControls";
import GoogleLoginButton from "./GoogleLoginButton";
import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useTheme } from "./ThemeProvider";
import type { AvatarEmotion } from "@/services/faceEmotionDetector";

type EmotionSource = 'text' | 'facial' | 'manual';

export default function AvatarChatLayout() {
    const { theme } = useTheme();
    const [messages, setMessages] = useState([
        { text: "Hello! I'm your virtual assistant.", timestamp: new Date(), isUser: false }
    ]);
    const [input, setInput] = useState("");
    const [isPanelExpanded, setIsPanelExpanded] = useState(false);
    const [waveKey, setWaveKey] = useState(0);
    const [avatarGender, setAvatarGender] = useState<"female" | "male">("female");
    const [isTyping, setIsTyping] = useState(false);
    
    // Authentication state
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [token, setToken] = useState<string | null>(null);
    const [showToken, setShowToken] = useState(false);
    
    // Emotion system state
    const [emotion, setEmotion] = useState<AvatarEmotion>('idle');
    const [emotionSource, setEmotionSource] = useState<EmotionSource>('text');
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [facialEmotionActive, setFacialEmotionActive] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const messagesRef = useRef(messages);
    const waveKeyRef = useRef(waveKey);
    const isTypingRef = useRef(isTyping);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const emotionRef = useRef(emotion);
    const isSpeakingRef = useRef(isSpeaking);

    // Keep refs in sync
    useEffect(() => { messagesRef.current = messages; }, [messages]);
    useEffect(() => { waveKeyRef.current = waveKey; }, [waveKey]);
    useEffect(() => { isTypingRef.current = isTyping; }, [isTyping]);
    useEffect(() => { emotionRef.current = emotion; }, [emotion]);
    useEffect(() => { isSpeakingRef.current = isSpeaking; }, [isSpeaking]);

    // Detect emotion from text
    const detectEmotion = useCallback((text: string): AvatarEmotion => {
        const lowerText = text.toLowerCase();
        
        if (lowerText.match(/\b(happy|joy|great|awesome|wonderful|love|excited|amazing|fantastic)\b/)) {
            return 'excited';
        }
        if (lowerText.match(/\b(sad|sorry|unfortunately|regret|disappointed|unfortunate)\b/)) {
            return 'sad';
        }
        if (lowerText.match(/\b(think|consider|perhaps|maybe|possibly|let me|hmm|interesting)\b/)) {
            return 'thinking';
        }
        if (lowerText.match(/\b(wow|amazing|surprised|incredible|unbelievable|really|seriously)\b/)) {
            return 'surprised';
        }
        if (lowerText.match(/\b(yes|sure|of course|absolutely|definitely|recommend)\b/)) {
            return 'happy';
        }
        
        return 'idle';
    }, []);

    // Handle facial emotion detection
    const handleFacialEmotion = useCallback((avatarEmotion: AvatarEmotion, confidence: number) => {
        if (confidence > 0.4 && emotionSource !== 'manual') {
            setEmotion(avatarEmotion);
            setEmotionSource('facial');
        }
    }, [emotionSource]);

    // Handle manual emotion override
    const handleManualEmotion = useCallback((manualEmotion: AvatarEmotion) => {
        setEmotion(manualEmotion);
        setEmotionSource('manual');
        
        // Reset to automatic after 3 seconds
        setTimeout(() => {
            if (facialEmotionActive) {
                setEmotionSource('facial');
            } else {
                setEmotionSource('text');
            }
        }, 3000);
    }, [facialEmotionActive]);

    // Handle voice transcript
    const handleVoiceTranscript = useCallback((text: string) => {
        setInput(text);
    }, []);

    const handleInputChange = (value: string) => {
        setInput(value);
        if (value.length > 0 && !isTyping) {
            setIsTyping(true);
        }
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
        }, 1000);
        if (value.length === 0) {
            setIsTyping(false);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        }
    };

    // Check authentication status on mount
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const checkAuth = () => {
            try {
                const storedToken = localStorage.getItem('token');
                setToken(storedToken);
                setIsAuthenticated(!!storedToken);
            } catch (error) {
                console.error('Error accessing localStorage:', error);
                setToken(null);
                setIsAuthenticated(false);
            }
        };

        checkAuth();
        window.addEventListener('storage', checkAuth);
        const interval = setInterval(checkAuth, 500);

        return () => {
            window.removeEventListener('storage', checkAuth);
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    // Handle login success
    const handleLoginSuccess = useCallback((newToken: string) => {
        setToken(newToken);
        setIsAuthenticated(true);
    }, []);

    // Copy token to clipboard
    const copyTokenToClipboard = async () => {
        if (token) {
            try {
                await navigator.clipboard.writeText(token);
                alert('Token copied to clipboard!');
            } catch (error) {
                console.error('Failed to copy token:', error);
                alert('Failed to copy. Please select and copy manually.');
            }
        }
    };

    const sendMessage = async () => {
        if (!input.trim() || isLoading) return;

        // Get token from state or localStorage
        let currentToken = token;
        if (!currentToken && typeof window !== 'undefined') {
            try {
                currentToken = localStorage.getItem('token');
            } catch (error) {
                console.error('Error accessing localStorage:', error);
            }
        }

        if (!currentToken) {
            setIsAuthenticated(false);
            setToken(null);
            alert('Your session has expired. Please sign in again.');
            return;
        }

        const userMessage = input.trim();
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

        setMessages([...messages, {
            text: userMessage,
            timestamp: new Date(),
            isUser: true
        }]);
        setInput('');
        setIsLoading(true);
        setIsSpeaking(true);

        const greetings = ['hi', 'hello', 'hey', 'hii', 'hiii', 'heya', 'yo', 'sup', 'howdy', 'greetings'];
        if (greetings.some(greeting => userMessage.toLowerCase().includes(greeting))) {
            setWaveKey(k => k + 1);
        }

        try {
            const controller = new AbortController();
            // const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout to allow slower responses

            const response = await fetch(`${apiUrl}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${currentToken}`,
                },
                body: JSON.stringify({
                    message: userMessage,
                    top_k: 1
                }),
                signal: controller.signal
            });

            // clearTimeout(timeoutId);

            if (!response.ok) {
                // Handle specific HTTP errors gracefully
                if (response.status === 404) {
                    throw new Error('SERVICE_UNAVAILABLE');
                } else if (response.status === 500) {
                    throw new Error('SERVER_ERROR');
                } else if (response.status === 429) {
                    throw new Error('RATE_LIMIT');
                } else {
                    throw new Error('REQUEST_FAILED');
                }
            }

            const data = await response.json();
                
                const responseText = data.response || "I'm sorry, I couldn't generate a response.";
                
                setMessages(prev => [...prev, {
                    text: responseText,
                    timestamp: new Date(),
                    isUser: false
                }]);

                // Auto-expand chat if response is longer than 50 words
                const wordCount = responseText.trim().split(/\s+/).length;
                if (wordCount > 50 && !isPanelExpanded) {
                    setIsPanelExpanded(true);
                }

                // Detect and set emotion from response
                if (emotionSource !== 'manual' && emotionSource !== 'facial') {
                    const detectedEmotion = detectEmotion(responseText);
                    setEmotion(detectedEmotion);
                    setEmotionSource('text');
                }

                // Simulate speaking duration
                setTimeout(() => {
                    setIsSpeaking(false);
                    setTimeout(() => {
                        if (emotionSource === 'text') {
                            setEmotion('idle');
                        }
                    }, 1000);
                }, 2000);

            } catch (err: any) {
                // Silent error logging for debugging without exposing to user
                if (process.env.NODE_ENV === 'development') {
                    console.error('Chat error:', err);
                }

                // User-friendly error messages based on error type
                let errorMessage = "I apologize for the inconvenience. Let me try to help you differently.";

                if (err.name === 'AbortError') {
                    errorMessage = "The request took too long. Please try asking a shorter question or try again.";
                } else if (err.message === 'SERVICE_UNAVAILABLE') {
                    errorMessage = "I'm currently updating. Please try again in a moment.";
                } else if (err.message === 'SERVER_ERROR') {
                    errorMessage = "I encountered a small hiccup. Please rephrase your question and try again.";
                } else if (err.message === 'RATE_LIMIT') {
                    errorMessage = "I'm getting a lot of requests right now. Please wait a moment and try again.";
                } else if (err.message === 'Failed to fetch' || err.message === 'REQUEST_FAILED') {
                    errorMessage = "I'm having trouble connecting. Please check that the backend is running and try again.";
                }

                setMessages(prev => [...prev, {
                    text: errorMessage,
                    timestamp: new Date(),
                    isUser: false
                }]);
                setIsSpeaking(false);
                setEmotion('sad');
                setEmotionSource('text');
                
                // Reset emotion after showing error
                setTimeout(() => {
                    if (emotionSource === 'text') {
                        setEmotion('idle');
                    }
                }, 3000);
            } finally {
                setIsLoading(false);
            }
    };

    const memoizedCanvas = useMemo(() => (
        <AvatarCanvas
            messagesRef={messagesRef}
            isMinimized={isPanelExpanded}
            waveKeyRef={waveKeyRef}
            avatarUrl={avatarGender === "female" ? "/avatar.vrm" : "/avatarmale.vrm"}
            isTypingRef={isTypingRef}
            isPanelExpanded={isPanelExpanded}
            emotionRef={emotionRef}
            isSpeakingRef={isSpeakingRef}
        />
    ), [isPanelExpanded, avatarGender]);

    const emotions: AvatarEmotion[] = ['idle', 'happy', 'sad', 'thinking', 'excited', 'surprised'];

    // Show login screen if not authenticated
    if (!isAuthenticated) {
        return (
            <div className="h-screen w-screen relative overflow-hidden flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
                <HamburgerMenu />
                <ThemeToggle />
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 text-center max-w-md shadow-2xl">
                    <h2 className="text-3xl font-bold text-white mb-4 flex items-center justify-center gap-2">
                        <span>⚔️</span>
                        <span>SHOgun AI Chat</span>
                    </h2>
                    <p className="text-purple-200 mb-6 leading-relaxed">
                        Please sign in with Google to continue
                    </p>
                    <GoogleLoginButton onLoginSuccess={handleLoginSuccess} />
                    <p className="text-purple-300 text-xs mt-4 opacity-75">
                        Your JWT token will be securely stored and sent with each request
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen w-screen relative overflow-hidden flex">
            <HamburgerMenu />
            <ThemeToggle />

            <div className={`relative transition-all duration-500 ${isPanelExpanded ? 'w-3/5' : 'w-full'}`}>
                {memoizedCanvas}
            </div>

            {isPanelExpanded ? (
                <div className={`w-2/5 border-l flex flex-col transition-all duration-300 ${theme === 'dark'
                        ? 'bg-gradient-to-b from-gray-900 to-gray-800 border-white/10'
                        : 'bg-gradient-to-b from-gray-50 to-gray-100 border-black/10'
                    }`}>
                    <div className={`p-4 border-b ${theme === 'dark' ? 'border-white/10' : 'border-black/10'}`}>
                        <div className="flex items-center justify-between">
                            <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-black'}`}>
                                Chat
                            </h2>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setShowToken(!showToken)}
                                    className="text-white text-xs hover:text-purple-200 transition-colors bg-white/20 px-2 py-1 rounded"
                                    title="Toggle JWT Token View"
                                >
                                    {showToken ? '🔒 Hide Token' : '🔓 Show Token'}
                                </button>
                                <button
                                    onClick={() => {
                                        localStorage.removeItem('token');
                                        setToken(null);
                                        setIsAuthenticated(false);
                                        setShowToken(false);
                                    }}
                                    className="text-white text-sm hover:text-purple-200 transition-colors"
                                >
                                    Sign Out
                                </button>
                                <button
                                    onClick={() => setIsPanelExpanded(false)}
                                    className={`p-2 rounded-lg transition-all border ${theme === 'dark'
                                            ? 'hover:bg-white/10 text-white border-white/20 bg-white/5'
                                            : 'hover:bg-black/10 text-black border-black/20 bg-black/5'
                                        }`}
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        {/* JWT Token Display */}
                        {showToken && token && (
                            <div className="mt-3 p-3 bg-white/10 backdrop-blur-sm rounded border border-white/20">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-white text-xs font-semibold">JWT Token (for testing):</p>
                                    <button
                                        onClick={copyTokenToClipboard}
                                        className="text-white text-xs hover:text-purple-200 transition-colors bg-white/20 px-2 py-1 rounded"
                                    >
                                        📋 Copy
                                    </button>
                                </div>
                                <div className="bg-gray-900/50 p-2 rounded text-xs text-purple-200 font-mono break-all max-h-32 overflow-y-auto">
                                    {token}
                                </div>
                                <p className="text-purple-100 text-xs mt-2 opacity-75">
                                    This token is sent in the Authorization header with every API request
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Emotion Source Indicator */}
                    <div className="px-4 py-2 text-center border-b border-white/10">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            emotionSource === 'facial' ? 'bg-green-500 text-white' :
                            emotionSource === 'text' ? 'bg-blue-500 text-white' :
                            'bg-orange-500 text-white'
                        }`}>
                            {emotionSource === 'facial' ? '📹 Facial Control' :
                             emotionSource === 'text' ? '💬 Text Control' :
                             '🎮 Manual Control'}
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-scrollbar">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] rounded-2xl p-3 ${msg.isUser
                                    ? 'bg-blue-600 text-white rounded-br-sm'
                                    : theme === 'dark'
                                        ? 'bg-white/10 text-white border border-white/20 rounded-bl-sm'
                                        : 'bg-black/10 text-black border border-black/20 rounded-bl-sm'
                                    }`}>
                                    <p className="text-sm leading-relaxed">{msg.text}</p>
                                    <span className={`text-xs mt-1 block ${msg.isUser
                                        ? 'text-blue-200'
                                        : theme === 'dark' ? 'text-white/50' : 'text-black/50'
                                        }`}>
                                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start animate-pulse">
                                <div className={`rounded-2xl p-4 ${
                                    theme === 'dark'
                                        ? 'bg-white/10 border border-white/20'
                                        : 'bg-black/10 border border-black/20'
                                }`}>
                                    <div className="flex items-center space-x-2">
                                        <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                        <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                        <span className={`text-sm ml-2 ${theme === 'dark' ? 'text-white/70' : 'text-black/70'}`}>
                                            Thinking...
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Manual Emotion Override */}
                    <div className="px-4 py-3 border-t border-white/10">
                        <h3 className="text-white/70 text-xs font-bold mb-2">🎭 Manual Emotion Override</h3>
                        <div className="flex flex-wrap gap-2">
                            {emotions.map((emo) => (
                                <button
                                    key={emo}
                                    onClick={() => handleManualEmotion(emo)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                        emotion === emo && emotionSource === 'manual'
                                            ? 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white scale-110'
                                            : 'bg-white/20 text-white/70 hover:bg-white/30'
                                    }`}
                                >
                                    {emo.charAt(0).toUpperCase() + emo.slice(1)}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-white/50 mt-2">Manual control lasts 3 seconds</p>
                    </div>

                    {/* Facial Emotion Detector */}
                    <div className="px-4 py-3 border-t border-white/10 max-h-96 overflow-y-auto">
                        <div className="mb-2">
                            <button
                                onClick={() => setFacialEmotionActive(!facialEmotionActive)}
                                className={`w-full px-4 py-2 rounded-lg font-bold transition-all ${
                                    facialEmotionActive
                                        ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                                        : 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                                }`}
                            >
                                {facialEmotionActive ? '⏸️ Pause Facial Detection' : '▶️ Start Facial Detection'}
                            </button>
                        </div>
                        <FacialEmotionDetector
                            onEmotionDetected={handleFacialEmotion}
                            isActive={facialEmotionActive}
                        />
                    </div>

                    {/* Avatar Selection */}
                    <div className="px-4 py-3 border-t border-white/10">
                        <div className="flex items-center gap-2">
                            <span className="text-white/70 text-xs">Avatar:</span>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setAvatarGender("female")}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${avatarGender === "female"
                                        ? 'bg-pink-500 text-white border border-pink-400'
                                        : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
                                        }`}
                                >
                                    Female
                                </button>
                                <button
                                    onClick={() => setAvatarGender("male")}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${avatarGender === "male"
                                        ? 'bg-blue-500 text-white border border-blue-400'
                                        : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
                                        }`}
                                >
                                    Male
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Input Area with Voice Controls */}
                    <div className={`p-4 border-t ${theme === 'dark' ? 'border-white/10' : 'border-black/10'}`}>
                        <div className="flex gap-2 mb-2">
                            <VoiceControls
                                onTranscript={handleVoiceTranscript}
                                onSpeaking={setIsSpeaking}
                            />
                        </div>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={input}
                                onChange={(e) => handleInputChange(e.target.value)}
                                className={`flex-1 backdrop-blur-sm border rounded-lg px-4 py-2 transition-all focus:outline-none ${theme === 'dark'
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-white/40'
                                        : 'bg-black/10 border-black/20 text-black placeholder-black/50 focus:border-black/40'
                                    }`}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        sendMessage();
                                    }
                                }}
                            />
                            <button
                                onClick={sendMessage}
                                disabled={isLoading}
                                className={`backdrop-blur-sm border rounded-lg px-4 py-2 transition-all ${theme === 'dark'
                                        ? 'bg-white/20 hover:bg-white/30 border-white/30 text-white'
                                        : 'bg-black/20 hover:bg-black/30 border-black/30 text-black'
                                    } disabled:opacity-50`}
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="absolute bottom-6 right-6 w-96 max-w-[90vw] z-20">
                    <div className={`backdrop-blur-md border rounded-2xl p-4 shadow-2xl transition-all duration-300 ${theme === 'dark'
                            ? 'bg-black/20 border-white/10'
                            : 'bg-white/20 border-black/10'
                        }`}>
                        <div className="flex items-center justify-between mb-3">
                            <span className={`text-xs ${theme === 'dark' ? 'text-white/70' : 'text-black/70'}`}>
                                Chat
                            </span>
                            <button
                                onClick={() => setIsPanelExpanded(true)}
                                className={`p-1.5 rounded-lg transition-all border ${theme === 'dark'
                                        ? 'hover:bg-white/10 text-white/90 hover:text-white border-white/20 bg-white/5'
                                        : 'hover:bg-black/10 text-black/90 hover:text-black border-black/20 bg-black/5'
                                    }`}
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                </svg>
                            </button>
                        </div>
                        {isLoading && (
                            <div className="mb-3 flex items-center gap-2">
                                <div className="flex space-x-1">
                                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                </div>
                                <span className={`text-xs ${theme === 'dark' ? 'text-white/70' : 'text-black/70'}`}>
                                    Thinking...
                                </span>
                            </div>
                        )}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={input}
                                onChange={(e) => handleInputChange(e.target.value)}
                                className={`flex-1 backdrop-blur-sm border rounded-lg px-4 py-2 transition-all focus:outline-none ${theme === 'dark'
                                        ? 'bg-white/10 border-white/20 text-white placeholder-white/50 focus:border-white/40'
                                        : 'bg-black/10 border-black/20 text-black placeholder-black/50 focus:border-black/40'
                                    }`}
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        sendMessage();
                                    }
                                }}
                            />
                            <button
                                onClick={sendMessage}
                                className={`backdrop-blur-sm border rounded-lg px-4 py-2 transition-all ${theme === 'dark'
                                        ? 'bg-white/20 hover:bg-white/30 border-white/30 text-white'
                                        : 'bg-black/20 hover:bg-black/30 border-black/30 text-black'
                                    }`}
                            >
                                Send
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
