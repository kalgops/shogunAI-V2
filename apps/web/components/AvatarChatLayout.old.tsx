"use client";

import AvatarCanvas from "./AvatarCanvas";
import ThemeToggle from "./ThemeToggle";
import HamburgerMenu from "./HamburgerMenu";
import { useState, useMemo, useRef, useEffect } from "react";
import { useTheme } from "./ThemeProvider";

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
    const messagesRef = useRef(messages);
    const waveKeyRef = useRef(waveKey);
    const isTypingRef = useRef(isTyping);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Keep refs in sync without triggering re-renders
    useEffect(() => {
        messagesRef.current = messages;
    }, [messages]);

    useEffect(() => {
        waveKeyRef.current = waveKey;
    }, [waveKey]);

    useEffect(() => {
        isTypingRef.current = isTyping;
    }, [isTyping]);

    // Handle input changes and typing detection
    const handleInputChange = (value: string) => {
        setInput(value);

        // Set typing to true when user starts typing
        if (value.length > 0 && !isTyping) {
            setIsTyping(true);
        }

        // Clear existing timeout and set new one
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Stop typing after 1 second of no input
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
        }, 1000);

        // Also stop typing if input is empty
        if (value.length === 0) {
            setIsTyping(false);
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        }
    };

    // Cleanup typing timeout on unmount
    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const sendMessage = async () => {
        if (input.trim()) {
            const userMessage = input.trim();
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

            setMessages([...messages, {
                text: userMessage,
                timestamp: new Date(),
                isUser: true
            }]);
            setInput('');
            setIsTyping(true);

            // Check if message is a greeting to trigger wave
            const greetings = ['hi', 'hello', 'hey', 'hii', 'hiii', 'heya', 'yo', 'sup', 'howdy', 'greetings'];
            if (greetings.some(greeting => userMessage.toLowerCase().includes(greeting))) {
                setWaveKey(k => k + 1); // Trigger wave animation
            }

            try {
                // Call backend API
                const response = await fetch(`${apiUrl}/chat`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        message: userMessage,
                        check_safety: true,
                        detect_emotion: true,
                    }),
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                
                // Update avatar emotion if emotion detected
                if (data.emotion) {
                    // You can add emotion handling here if needed
                    console.log('Detected emotion:', data.emotion);
                }

                setMessages(prev => [...prev, {
                    text: data.response || "I'm sorry, I couldn't generate a response.",
                    timestamp: new Date(),
                    isUser: false
                }]);
            } catch (err) {
                console.error('Chat error:', err);
                setMessages(prev => [...prev, {
                    text: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
                    timestamp: new Date(),
                    isUser: false
                }]);
            } finally {
                setIsTyping(false);
            }
        }
    };

    // Memoize the canvas so it only re-renders when panel state or avatar changes
    // Messages, wave, and typing are passed via refs to prevent re-renders
    const memoizedCanvas = useMemo(() => (
        <AvatarCanvas
            messagesRef={messagesRef}
            isMinimized={isPanelExpanded}
            waveKeyRef={waveKeyRef}
            avatarUrl={avatarGender === "female" ? "/avatar.vrm" : "/avatarmale.vrm"}
            isTypingRef={isTypingRef}
            isPanelExpanded={isPanelExpanded}
        />
    ), [isPanelExpanded, avatarGender]);

    return (
        <div className="h-screen w-screen relative overflow-hidden flex">
            {/* Hamburger Menu */}
            <HamburgerMenu />
            
            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* 3D Background - adjusts width based on panel state */}
            <div className={`relative transition-all duration-500 ${isPanelExpanded ? 'w-3/5' : 'w-full'}`}>
                {memoizedCanvas}
            </div>

            {/* Chatbox - changes between overlay and panel */}
            {isPanelExpanded ? (
                /* Panel Expanded: Side Panel (2/5 of screen) - BIG CHATBOX */
                <div className={`w-2/5 border-l flex flex-col transition-all duration-300 ${theme === 'dark'
                        ? 'bg-gradient-to-b from-gray-900 to-gray-800 border-white/10'
                        : 'bg-gradient-to-b from-gray-50 to-gray-100 border-black/10'
                    }`}>
                    {/* Header */}
                    <div className={`p-4 border-b flex items-center justify-between ${theme === 'dark'
                            ? 'border-white/10'
                            : 'border-black/10'
                        }`}>
                        <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-black'
                            }`}>Chat</h2>
                        <button
                            onClick={() => setIsPanelExpanded(false)}
                            className={`p-2 rounded-lg transition-all border ${theme === 'dark'
                                    ? 'hover:bg-white/10 text-white border-white/20 bg-white/5'
                                    : 'hover:bg-black/10 text-black border-black/20 bg-black/5'
                                }`}
                            title="Minimize"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-scrollbar">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-[80%] rounded-2xl p-3 ${msg.isUser
                                    ? 'bg-blue-600 text-white rounded-br-sm'
                                    : theme === 'dark'
                                        ? 'bg-white/10 text-white border border-white/20 rounded-bl-sm'
                                        : 'bg-black/10 text-black border border-black/20 rounded-bl-sm'
                                    }`}>
                                    <p className="text-sm leading-relaxed">{msg.text}</p>
                                    <span className={`text-xs mt-1 block ${msg.isUser
                                        ? 'text-blue-200'
                                        : theme === 'dark'
                                            ? 'text-white/50'
                                            : 'text-black/50'
                                        }`}>
                                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Avatar Selection */}
                    <div className="px-4 pb-3 border-t border-white/10">
                        <div className="flex items-center gap-2 pt-3">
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

                    {/* Input Area */}
                    <div className={`p-4 border-t ${theme === 'dark'
                            ? 'border-white/10'
                            : 'border-black/10'
                        }`}>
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
            ) : (
                /* Panel Collapsed: Overlay at bottom-right - SMALL CHATBOX */
                <>
                    <div className="absolute bottom-6 right-6 w-96 max-w-[90vw] z-20">
                        <div className={`backdrop-blur-md border rounded-2xl p-4 shadow-2xl transition-all duration-300 ${theme === 'dark'
                                ? 'bg-black/20 border-white/10'
                                : 'bg-white/20 border-black/10'
                            }`}>
                            <div className="flex items-center justify-between mb-3">
                                <span className={`text-xs ${theme === 'dark' ? 'text-white/70' : 'text-black/70'
                                    }`}>Chat</span>
                                <button
                                    onClick={() => setIsPanelExpanded(true)}
                                    className={`p-1.5 rounded-lg transition-all border ${theme === 'dark'
                                            ? 'hover:bg-white/10 text-white/90 hover:text-white border-white/20 bg-white/5'
                                            : 'hover:bg-black/10 text-black/90 hover:text-black border-black/20 bg-black/5'
                                        }`}
                                    title="Maximize"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                    </svg>
                                </button>
                            </div>
                            {/* Avatar Selection - Compact */}
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-white/60 text-xs">Avatar:</span>
                                <div className="flex gap-1.5">
                                    <button
                                        onClick={() => setAvatarGender("female")}
                                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${avatarGender === "female"
                                            ? 'bg-pink-500 text-white border border-pink-400'
                                            : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
                                            }`}
                                    >
                                        Female
                                    </button>
                                    <button
                                        onClick={() => setAvatarGender("male")}
                                        className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${avatarGender === "male"
                                            ? 'bg-blue-500 text-white border border-blue-400'
                                            : 'bg-white/10 text-white/70 border border-white/20 hover:bg-white/20'
                                            }`}
                                    >
                                        Male
                                    </button>
                                </div>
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
                </>
            )}
        </div>
    );
}