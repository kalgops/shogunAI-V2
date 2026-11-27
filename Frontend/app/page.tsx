"use client";

import { useState, useRef, useEffect, lazy, Suspense } from "react";
import { useRouter } from "next/navigation";
import HamburgerMenu from "../components/HamburgerMenu";
import ThemeToggle from "../components/ThemeToggle";

// Lazy load heavy components for better performance
const AnimeWorld = lazy(() => import('@/components/AnimeWorld'));

export default function Page() {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [glitchText, setGlitchText] = useState("ENTER THE REALM");
  const [isMounted, setIsMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Handle mounting to prevent hydration issues
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Glitch effect for Enter the Realm (only after mounting)
  useEffect(() => {
    if (!isMounted) return;
    
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const originalText = "ENTER THE REALM";
    let interval: NodeJS.Timeout;
    const startGlitch = () => {
      let iterations = 0;
      interval = setInterval(() => {
        setGlitchText(
          originalText
            .split("")
            .map((char, index) => {
              if (index < iterations) return originalText[index];
              // Use deterministic character selection to avoid hydration issues
              return glitchChars[index % glitchChars.length];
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
    const timer = setTimeout(startGlitch, 1000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [isMounted]);

  // Removed mouse movement tracking for stable view

  const handleJourneyClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsTransitioning(true);

    setTimeout(() => {
      router.push('/chat');
    }, 1500);
  };

  // Removed parallax styles for stable view

  return (
    <div ref={containerRef} className="relative w-full h-screen overflow-hidden">
      <div>
        <Suspense fallback={<div className="w-full h-screen bg-gradient-to-b from-indigo-950 via-purple-800 to-pink-700" />}>
          <AnimeWorld />
        </Suspense>
      </div>

      <HamburgerMenu />
      <ThemeToggle />

      <div
        className={`fixed inset-0 z-50 pointer-events-none transition-all duration-1500 ${isTransitioning
          ? 'bg-gradient-to-br from-purple-900 via-blue-900 to-cyan-900 opacity-100'
          : 'opacity-0'
          }`}
      >
        {isTransitioning && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center space-y-6 animate-fade-in">
              <div className="relative">
                <div className="w-24 h-24 mx-auto border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-0 w-24 h-24 mx-auto border-4 border-purple-400 border-t-transparent rounded-full animate-spin-reverse"
                  style={{ animationDuration: '1.5s' }} />
              </div>
              <p className="text-2xl text-white font-light animate-pulse">
                Entering the Realm...
              </p>
              <div className="flex gap-2 justify-center">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div
        className="absolute inset-0 flex flex-col items-center z-10 pointer-events-none"
      >
        <div className="flex flex-col items-center mt-72 md:mt-96">
          {/* Removed code-style tags above heading */}
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight text-center animate-fade-in">
            <span className="bg-gradient-to-r from-white via-gray-300 to-gray-600 bg-clip-text text-transparent hover:from-gray-400 hover:via-white hover:to-gray-400 transition-all duration-500">
              {glitchText}
            </span>
          </h1>
          {/* Removed code-style tags below heading */}
          <div className="pt-8 pointer-events-auto">
            <button
              onClick={handleJourneyClick}
              disabled={isTransitioning}
              className="group relative inline-block px-10 py-5 text-lg font-semibold text-white bg-gradient-to-r from-gray-800/80 via-gray-700/80 to-gray-800/80 rounded-full hover:scale-105 active:scale-95 transition-all duration-300 shadow-2xl hover:shadow-white/20 border-2 border-white/30 backdrop-blur-sm overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed hover:from-gray-700/90 hover:via-gray-600/90 hover:to-gray-700/90"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              <div className="absolute inset-0 rounded-full opacity-0 group-active:opacity-100 group-active:animate-ping bg-white/30" />
              <span className="relative z-10 flex items-center gap-2">
                Talk with the Shogun AI
                <svg
                  className="w-5 h-5 transform group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-white rounded-full animate-particle-burst"
                    style={{
                      left: '50%',
                      top: '50%',
                      animationDelay: `${i * 0.1}s`,
                      transform: `rotate(${i * 45}deg)`,
                    }}
                  />
                ))}
              </div>
            </button>
          </div>
        </div>
      </div>


    </div>
  );
}
