"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import HamburgerMenu from "../../components/HamburgerMenu";

export default function FeaturesPage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [glitchText, setGlitchText] = useState("FEATURES");
  const [particles, setParticles] = useState<Array<{left: string, top: string, delay: string, duration: string}>>([]);
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle mounting to prevent hydration issues
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Mouse tracking for interactive effects (only after mounted)
  useEffect(() => {
    if (!isMounted) return;
    
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePosition({
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isMounted]);

  // Initialize particles and visibility (deterministic for hydration)
  useEffect(() => {
    if (!isMounted) return;
    
    const generatedParticles = [...Array(15)].map((_, i) => ({
      left: `${(i * 6.67) % 100}%`,
      top: `${(i * 8.33) % 100}%`,
      delay: `${(i * 0.2) % 3}s`,
      duration: `${2 + (i % 3)}s`,
    }));
    
    const timer = setTimeout(() => {
      setParticles(generatedParticles);
      setIsVisible(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [isMounted]);

  // Glitch text effect (only after mounted)
  useEffect(() => {
    if (!isMounted) return;
    
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const originalText = "FEATURES";
    let interval: NodeJS.Timeout;

    const startGlitch = () => {
      let iterations = 0;
      interval = setInterval(() => {
        setGlitchText(
          originalText
            .split("")
            .map((char, index) => {
              if (index < iterations) return originalText[index];
              // Use deterministic character selection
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
  }, []);

  return (
    <div 
      ref={containerRef}
      className="min-h-screen bg-black text-white overflow-hidden relative"
      style={{
        background: `radial-gradient(circle at ${50 + mousePosition.x * 10}% ${50 + mousePosition.y * 10}%, #1a1a1a 0%, #000000 70%)`
      }}
    >
      <HamburgerMenu />
      
      {/* Animated Background Grid */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
            transform: `translate(${mousePosition.x * 20}px, ${mousePosition.y * 20}px)`,
            transition: 'transform 0.3s ease-out'
          }}
        />
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-gray-400 rounded-full animate-pulse"
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 px-4 py-8">
        {/* Back Button */}
        <Link 
          href="/"
          className="group inline-flex items-center text-gray-400 hover:text-white mb-8 transition-all duration-300 hover:translate-x-2"
        >
          <svg className="w-5 h-5 mr-2 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="text-sm font-mono">../back</span>
        </Link>

        {/* Hero Section */}
        <div className={`max-w-7xl mx-auto transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="text-center mb-16">
            <div className="mb-4">
              <span className="text-gray-500 text-sm font-mono">{'<Features>'}</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
              <span className="bg-gradient-to-r from-white via-gray-300 to-gray-600 bg-clip-text text-transparent hover:from-gray-400 hover:via-white hover:to-gray-400 transition-all duration-500">
                {glitchText}
              </span>
            </h1>
            <div className="text-gray-500 text-sm font-mono">
              {'</Features>'}
            </div>
          </div>

          {/* Interactive Tech Stack */}
          <div className="max-w-4xl mx-auto mb-20">
            <h2 className="text-3xl font-bold text-center mb-8">
              <span className="bg-gradient-to-r from-gray-200 to-white bg-clip-text text-transparent">
                Built with Cutting-Edge Tech
              </span>
            </h2>
            <div className="flex flex-wrap justify-center gap-4 mb-12">
              {[
                { name: "Three.js", color: "bg-green-500/20 border-green-400/50 text-green-300", desc: "3D Graphics Engine" },
                { name: "React", color: "bg-blue-500/20 border-blue-400/50 text-blue-300", desc: "UI Framework" },
                { name: "VRM", color: "bg-purple-500/20 border-purple-400/50 text-purple-300", desc: "Avatar Standard" },
                { name: "Next.js", color: "bg-gray-500/20 border-gray-400/50 text-gray-300", desc: "Full-Stack Framework" },
                { name: "AI/ML", color: "bg-cyan-500/20 border-cyan-400/50 text-cyan-300", desc: "Intelligence Layer" },
                { name: "WebGL", color: "bg-pink-500/20 border-pink-400/50 text-pink-300", desc: "GPU Acceleration" }
              ].map((tech, i) => (
                <div
                  key={i}
                  className={`group relative px-4 py-2 rounded-full border transition-all duration-300 hover:scale-110 cursor-pointer ${tech.color}`}
                  onMouseEnter={() => setHoveredTech(tech.name)}
                  onMouseLeave={() => setHoveredTech(null)}
                >
                  <span className="font-semibold font-mono text-sm group-hover:animate-pulse">
                    {tech.name}
                  </span>
                  {hoveredTech === tech.name && (
                    <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs px-3 py-1 rounded-lg border border-gray-600 whitespace-nowrap animate-fade-in">
                      {tech.desc}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Demo Preview */}
          <div className="max-w-5xl mx-auto mb-20">
            <Link href="/" className="block">
              <div className="group relative bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm border border-gray-600 rounded-3xl p-8 hover:border-cyan-400/50 transition-all duration-700 overflow-hidden cursor-pointer">
                {/* Animated background particles */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-cyan-400/30 rounded-full animate-ping"
                      style={{
                        left: `${10 + (i * 8)}%`,
                        top: `${20 + (i % 4) * 15}%`,
                        animationDelay: `${i * 0.2}s`,
                        animationDuration: '3s'
                      }}
                    />
                  ))}
                </div>
                
                <div className="relative z-10 text-center">
                  <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors">
                    See It In Action
                  </h3>
                  <p className="text-gray-400 mb-6 group-hover:text-gray-300 transition-colors">
                    Experience the future of avatar interaction with our live demo
                  </p>
                  <div className="inline-block p-4 bg-gray-800/50 rounded-2xl border border-gray-700 group-hover:border-cyan-400/50 transition-all duration-500 group-hover:scale-105">
                    <div className="w-48 h-32 bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl flex items-center justify-center group-hover:from-cyan-900/50 group-hover:to-purple-900/50 transition-all duration-500">
                      <div className="text-center">
                        <div className="w-8 h-8 bg-cyan-400 rounded-full mx-auto mb-2 group-hover:animate-bounce" />
                        <span className="text-xs text-gray-400 font-mono group-hover:text-cyan-300">LIVE DEMO</span>
                        <div className="text-xs text-gray-500 mt-1 group-hover:text-cyan-400 transition-colors">
                          Click to Enter
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Hover indicator */}
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <svg className="w-6 h-6 text-cyan-400 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </div>
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-16">
            {/* Real-time Animation */}
            <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-cyan-400/50 transition-all duration-500 hover:scale-105 hover:-rotate-1 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mb-4 group-hover:animate-spin transition-transform duration-700 text-gray-400 group-hover:text-cyan-300">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-cyan-300 transition-colors">Real-time Animation</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed text-sm">
                  Instantaneous response to user emotions with fluid character movements and expressions.
                </p>
              </div>
            </div>

            {/* Emotion Detection */}
            <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 hover:rotate-1 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mb-4 group-hover:animate-bounce transition-transform duration-700 text-gray-400 group-hover:text-purple-300">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-purple-300 transition-colors">Emotion Detection</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed text-sm">
                  Analyze facial and vocal cues to understand and respond to user emotions accurately.
                </p>
              </div>
            </div>

            {/* Multi-agent Reasoning */}
            <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-pink-400/50 transition-all duration-500 hover:scale-105 hover:-rotate-1 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mb-4 group-hover:animate-pulse transition-transform duration-700 text-gray-400 group-hover:text-pink-300">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-pink-300 transition-colors">Multi-agent Reasoning</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed text-sm">
                  Collaborative AI decision-making model for sophisticated conversation dynamics.
                </p>
              </div>
            </div>

            {/* Cloud-native Scalability */}
            <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-cyan-400/50 transition-all duration-500 hover:scale-105 hover:rotate-1 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mb-4 group-hover:animate-spin transition-transform duration-700 text-gray-400 group-hover:text-cyan-300">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-cyan-300 transition-colors">Cloud Scalability</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed text-sm">
                  Efficiently adaptable to user needs with robust cloud infrastructure.
                </p>
              </div>
            </div>

            {/* Advanced AI Architecture */}
            <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 hover:-rotate-1 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mb-4 group-hover:animate-bounce transition-transform duration-700 text-gray-400 group-hover:text-purple-300">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-purple-300 transition-colors">AI Architecture</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed text-sm">
                  Robust framework for emotional intelligence and seamless AI communication.
                </p>
              </div>
            </div>

            {/* User Customization */}
            <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-pink-400/50 transition-all duration-500 hover:scale-105 hover:rotate-1 cursor-pointer overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10">
                <div className="mb-4 group-hover:animate-pulse transition-transform duration-700 text-gray-400 group-hover:text-pink-300">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white group-hover:text-pink-300 transition-colors">User Customization</h3>
                <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed text-sm">
                  Tailored experiences for individual users with personalized avatar interactions.
                </p>
              </div>
            </div>
          </div>

          {/* Advanced Features Section */}
          <div className="max-w-6xl mx-auto mb-20">
            <h2 className="text-3xl font-bold text-center mb-12">
              <span className="bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">
                Advanced Features
              </span>
            </h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-cyan-400/50 transition-all duration-500 hover:scale-105 hover:-rotate-1 cursor-pointer overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="mb-4 group-hover:animate-spin transition-transform duration-700 text-gray-400 group-hover:text-cyan-300">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-3 text-white group-hover:text-cyan-300 transition-colors">3D Avatar Technology</h3>
                  <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                    Experience lifelike interactions with advanced VRM-powered 3D avatars that respond 
                    to your conversations with realistic animations and expressions synced to emotions.
                  </p>
                </div>
              </div>

              <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 hover:rotate-1 cursor-pointer overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="mb-4 group-hover:animate-bounce transition-transform duration-700 text-gray-400 group-hover:text-purple-300">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-3 text-white group-hover:text-purple-300 transition-colors">Personalized Interaction</h3>
                  <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                    Tailors responses to individual needs with advanced emotion inference that 
                    understands and responds to feelings for truly personalized conversations.
                  </p>
                </div>
              </div>

              <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-pink-400/50 transition-all duration-500 hover:scale-105 hover:-rotate-1 cursor-pointer overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="mb-4 group-hover:animate-pulse transition-transform duration-700 text-gray-400 group-hover:text-pink-300">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-3 text-white group-hover:text-pink-300 transition-colors">Immersive Environments</h3>
                  <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                    Explore beautiful, anime-inspired worlds with dynamic day/night cycles, floating islands, 
                    and atmospheric effects that bring the experience to life.
                  </p>
                </div>
              </div>

              <div className="group bg-gray-900/30 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-cyan-400/50 transition-all duration-500 hover:scale-105 hover:rotate-1 cursor-pointer overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative z-10">
                  <div className="mb-4 group-hover:animate-spin transition-transform duration-700 text-gray-400 group-hover:text-cyan-300">
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold mb-3 text-white group-hover:text-cyan-300 transition-colors">Secure & Private</h3>
                  <p className="text-gray-400 group-hover:text-gray-300 transition-colors leading-relaxed">
                    Your conversations and data are protected with industry-standard security 
                    measures, ensuring your privacy is always maintained with encrypted communications.
                  </p>
                </div>
              </div>
            </div>
          </div>



          {/* Interactive Performance Metrics */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="bg-gradient-to-r from-gray-900/50 to-gray-800/50 backdrop-blur-sm rounded-3xl p-8 border border-gray-700 hover:border-purple-400/50 transition-all duration-500">
              <h3 className="text-2xl font-bold text-center text-white mb-8">
                Performance Metrics
              </h3>
              <div className="grid md:grid-cols-4 gap-6">
                {[
                  { metric: "FPS", value: "60+", desc: "Smooth rendering" },
                  { metric: "Latency", value: "<50ms", desc: "Real-time response" },
                  { metric: "Quality", value: "4K", desc: "Ultra HD support" },
                  { metric: "Devices", value: "∞", desc: "Cross-platform" }
                ].map((perf, i) => (
                  <div key={i} className="text-center group cursor-pointer">
                    <div className="mb-2">
                      <div className="text-2xl font-bold text-purple-400 group-hover:animate-bounce">
                        {perf.value}
                      </div>
                      <div className="text-sm text-gray-500 group-hover:text-purple-300 transition-colors">
                        {perf.metric}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
                      {perf.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Call to Action */}
          <div className="text-center">
            <div className="inline-block p-8 bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-3xl hover:border-cyan-400/50 transition-all duration-500 group cursor-pointer">
              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors">
                Ready to Experience the Future?
              </h3>
              <p className="text-gray-400 mb-6 group-hover:text-gray-300 transition-colors max-w-md">
                Join thousands of users already exploring the next generation of avatar interaction.
              </p>
              <div className="flex justify-center items-center gap-4">
                <Link href="/" className="px-6 py-3 bg-cyan-500/20 border border-cyan-400/50 rounded-full text-cyan-300 font-semibold hover:bg-cyan-500/30 transition-all duration-300 group-hover:animate-pulse hover:scale-105 cursor-pointer">
                  Try Demo
                </Link>
              </div>
              
              {/* Animated indicators */}
              <div className="flex justify-center items-center mt-6 space-x-2">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-cyan-400/50 rounded-full animate-pulse group-hover:animate-bounce"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
