"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function Footer() {
    const [glitchText, setGlitchText] = useState("Shogun AI");
    const [particles, setParticles] = useState<Array<{ left: string, top: string, delay: string, duration: string }>>([]);
    const [isMounted, setIsMounted] = useState(false);
    const pathname = usePathname();
    const showThemeToggle = pathname === "/";

    // Handle mounting to prevent hydration issues
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Glitch effect for brand name
    useEffect(() => {
        const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
        const originalText = "Shogun AI";

        const startGlitch = () => {
            let iterations = 0;
            const interval = setInterval(() => {
                setGlitchText(
                    originalText
                        .split("")
                        .map((char, index) => {
                            if (index < iterations) return originalText[index];
                            return glitchChars[Math.floor(Math.random() * glitchChars.length)];
                        })
                        .join("")
                );

                iterations += 1 / 3;

                if (iterations >= originalText.length) {
                    clearInterval(interval);
                    setGlitchText(originalText);
                }
            }, 30);
        };

        const timer = setTimeout(startGlitch, 3000);
        const recurringTimer = setInterval(startGlitch, 10000);

        return () => {
            clearTimeout(timer);
            clearInterval(recurringTimer);
        };
    }, []);

    // Generate subtle particles (only after mounting to prevent hydration issues)
    useEffect(() => {
        if (isMounted) {
            const generatedParticles = [...Array(8)].map((_, i) => ({
                left: `${(i * 12.5) + (Math.random() * 10)}%`,
                top: `${(i * 12.5) + (Math.random() * 10)}%`,
                delay: `${i * 0.5}s`,
                duration: `${4 + (i % 3)}s`,
            }));
            setParticles(generatedParticles);
        }
    }, [isMounted]);

    return (
        <footer className="bg-gradient-to-t from-black/80 via-black/60 to-transparent text-white pt-16 pb-8 px-4 md:px-16 lg:px-32 relative overflow-hidden">
            {/* Theme Toggle Button (only on home page) */}
            {isMounted && showThemeToggle && (
                <div className="absolute top-6 right-6 z-40">
                    {/* ThemeToggle will be rendered here when properly imported */}
                </div>
            )}
            {/* Subtle floating particles */}
            <div className="absolute inset-0 pointer-events-none">
                {particles.map((particle, i) => (
                    <div
                        key={i}
                        className="absolute w-0.5 h-0.5 bg-white/40 rounded-full animate-pulse opacity-30"
                        style={{
                            left: particle.left,
                            top: particle.top,
                            animationDelay: particle.delay,
                            animationDuration: particle.duration,
                        }}
                    />
                ))}
            </div>

            {/* Gradient accent */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <div className="relative max-w-7xl mx-auto px-6 py-16">
                {/* Main Footer Content */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    {/* Brand Section */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="group">
                            <h3 className="text-3xl font-bold text-white mb-3 tracking-tight font-mono">
                                {glitchText}
                            </h3>
                            <div className="w-12 h-0.5 bg-gradient-to-r from-white via-gray-300 to-transparent mb-6 group-hover:w-16 transition-all duration-300"></div>
                        </div>
                        <p className="text-gray-300 mb-8 max-w-md leading-relaxed text-lg">
                            Experience the future of 3D avatar interaction with AI-powered conversations
                            and immersive virtual environments.
                        </p>
                        {/* Social Links */}
                        <div className="flex space-x-3">
                            <a
                                href="#"
                                className="group w-12 h-12 bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/20 rounded-xl flex items-center justify-center transition-all duration-500 hover:scale-110 hover:-translate-y-1"
                                aria-label="Twitter"
                            >
                                <svg className="w-5 h-5 text-gray-300 group-hover:text-white transition-all duration-300" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                                </svg>
                            </a>
                            <a
                                href="#"
                                className="group w-12 h-12 bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/20 rounded-xl flex items-center justify-center transition-all duration-500 hover:scale-110 hover:-translate-y-1"
                                aria-label="GitHub"
                            >
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                                </svg>
                            </a>
                            <a
                                href="https://www.reddit.com/r/ShogunAI/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group w-12 h-12 bg-white/5 hover:bg-white/10 backdrop-blur-sm border border-white/10 hover:border-white/20 rounded-xl flex items-center justify-center transition-all duration-500 hover:scale-110 hover:-translate-y-1"
                                aria-label="Reddit"
                            >
                                <svg className="w-5 h-5 text-gray-300 group-hover:text-white transition-all duration-300" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M20.5 12.5c0-1.38-1.12-2.5-2.5-2.5-.66 0-1.26.26-1.71.68-1.13-.72-2.61-1.18-4.29-1.18-1.68 0-3.16.46-4.29 1.18-.45-.42-1.05-.68-1.71-.68-1.38 0-2.5 1.12-2.5 2.5 0 .98.57 1.82 1.39 2.23-.03.18-.05.36-.05.55 0 2.21 3.13 4 7 4s7-1.79 7-4c0-.19-.02-.37-.05-.55.82-.41 1.39-1.25 1.39-2.23zm-13 0c0-.83.67-1.5 1.5-1.5.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5c-.83 0-1.5-.67-1.5-1.5zm10.5 3c0 1.1-2.24 2-5 2s-5-.9-5-2c0-.13.03-.25.08-.37.89.77 2.61 1.37 4.92 1.37s4.03-.6 4.92-1.37c.05.12.08.24.08.37zm-1-1.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5zm-5.5-7c0-.55.45-1 1-1s1 .45 1 1-.45 1-1 1-1-.45-1-1zm7.5 2.5c-.28 0-.5-.22-.5-.5s.22-.5.5-.5.5.22.5.5-.22.5-.5.5z" />
                                    <circle cx="17.5" cy="6.5" r="1.5" />
                                    <circle cx="6.5" cy="6.5" r="1.5" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-6">
                            Navigation
                        </h4>
                        <ul className="space-y-4">
                            <li>
                                <Link href="/" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/about" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/features" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Features
                                </Link>
                            </li>
                            <li>
                            </li>
                            <li>
                                <Link href="/chat" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Avatar Agent
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-lg font-semibold text-white mb-6">
                            Support
                        </h4>
                        <ul className="space-y-4">
                            <li>
                                <Link href="#" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Documentation
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Help Center
                                </Link>
                            </li>
                            <li>
                                <Link href="#" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Contact Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/signin" className="text-gray-300 hover:text-white transition-all duration-300 text-sm hover:tracking-wide">
                                    Sign In
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-700/30 pt-8 mt-8 flex flex-col md:flex-row justify-between items-center">
                    <div className="text-gray-400 text-sm mb-4 md:mb-0">
                        © 2025 Shogun AI. All rights reserved.
                    </div>
                    <div className="flex space-x-8 text-sm">
                        <Link href="#" className="text-gray-400 hover:text-white transition-all duration-300">
                            Privacy Policy
                        </Link>
                        <Link href="#" className="text-gray-400 hover:text-white transition-all duration-300">
                            Terms of Service
                        </Link>
                        <Link href="#" className="text-gray-400 hover:text-white transition-all duration-300">
                            Cookie Policy
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}