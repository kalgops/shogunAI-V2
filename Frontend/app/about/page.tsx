"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import HamburgerMenu from "../../components/HamburgerMenu";

export default function AboutPage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [glitchText, setGlitchText] = useState("ABOUT US");
  const [particles, setParticles] = useState<Array<{left: string, top: string, delay: string, duration: string}>>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mouse tracking for interactive effects
  useEffect(() => {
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
  }, []);

  // Initialize particles (deterministic for hydration)
  useEffect(() => {
    const generatedParticles = [...Array(20)].map((_, i) => ({
      left: `${(i * 5) % 100}%`,
      top: `${(i * 7.5) % 100}%`,
      delay: `${(i * 0.15) % 3}s`,
      duration: `${2 + (i % 3)}s`,
    }));
    
    const timer = setTimeout(() => {
      setParticles(generatedParticles);
      setIsVisible(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Glitch text effect
  useEffect(() => {
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    const originalText = "ABOUT US";
    let interval: NodeJS.Timeout;

    const startGlitch = () => {
      let iterations = 0;
      interval = setInterval(() => {
        setGlitchText(
          originalText
            .split("")
            .map((char, index) => {
              if (index < iterations) return originalText[index];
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



  const stats = [
    { 
      number: "3D", 
      label: "Avatar Reality", 
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      )
    },
    { 
      number: "AI", 
      label: "Powered Chat", 
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      )
    },
    { 
      number: "VRM", 
      label: "Model Support", 
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    { 
      number: "∞", 
      label: "Creative Freedom", 
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a4 4 0 004-4V5z" />
        </svg>
      )
    }
  ];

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
              <span className="text-gray-500 text-sm font-mono">{'<AboutUs>'}</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
              <span className="bg-gradient-to-r from-white via-gray-300 to-gray-600 bg-clip-text text-transparent hover:from-gray-400 hover:via-white hover:to-gray-400 transition-all duration-500">
                {glitchText}
              </span>
            </h1>
            <div className="text-gray-500 text-sm font-mono">
              {'</AboutUs>'}
            </div>
          </div>

          {/* Mission Statement */}
          <div className="max-w-4xl mx-auto text-center mb-32">
            <div className="space-y-6 text-lg text-gray-300">
              <p className="text-xl md:text-2xl leading-relaxed font-light">
                Welcome to{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 bg-clip-text text-transparent font-semibold">
                  Shogun AI
                </span>
                , where cutting-edge technology meets immersive experiences.
              </p>
              <p className="text-lg leading-relaxed">
                We&apos;re pioneering the future of digital interaction through innovative avatar technology 
                and multi-agent AI architecture that enables seamless real-time emotion detection and response.
              </p>
              <p className="text-lg leading-relaxed">
                Our mission is to create meaningful connections in virtual spaces, bringing people 
                together through lifelike avatars and intelligent conversational agents that understand 
                and respond with unprecedented emotional intelligence and personalization.
              </p>
            </div>
          </div>

          {/* Competitive Analysis Section */}
          <div className="max-w-6xl mx-auto mb-32">
            <h2 className="text-4xl font-bold text-center mb-4">
              <span className="bg-gradient-to-r from-purple-300 to-cyan-300 bg-clip-text text-transparent">
                Competitive Analysis
              </span>
            </h2>
            <p className="text-gray-400 text-center mb-16 text-lg">Understanding Our Place in the Market</p>
            
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              {/* Emotional Engagement */}
              <div className="group bg-gradient-to-br from-purple-900/30 to-purple-800/30 backdrop-blur-sm border border-purple-500/30 rounded-3xl p-8 hover:border-purple-400/50 transition-all duration-500 cursor-pointer hover:scale-105">
                <div className="text-purple-400 mb-4 group-hover:animate-bounce">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-4 group-hover:text-purple-300 transition-colors">
                  Emotional Engagement
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  Unlike competitors, Shogun AI focuses on deep emotional engagement, creating 
                  meaningful connections through anime avatars that resonate with users&apos; feelings 
                  and experiences.
                </p>
              </div>

              {/* Unique Identity */}
              <div className="group bg-gradient-to-br from-cyan-900/30 to-cyan-800/30 backdrop-blur-sm border border-cyan-500/30 rounded-3xl p-8 hover:border-cyan-400/50 transition-all duration-500 cursor-pointer hover:scale-105">
                <div className="text-cyan-400 mb-4 group-hover:animate-spin transition-transform duration-700">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-4 group-hover:text-cyan-300 transition-colors">
                  Unique Identity
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  Shogun AI combines emotion and identity, allowing users to express themselves uniquely. 
                  This personalization differentiates us from platforms that lack a sense of 
                  character or embodiment.
                </p>
              </div>

              {/* Advanced Technology */}
              <div className="group bg-gradient-to-br from-pink-900/30 to-pink-800/30 backdrop-blur-sm border border-pink-500/30 rounded-3xl p-8 hover:border-pink-400/50 transition-all duration-500 cursor-pointer hover:scale-105">
                <div className="text-pink-400 mb-4 group-hover:animate-pulse">
                  <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold text-white mb-4 group-hover:text-pink-300 transition-colors">
                  Advanced Technology
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  Our multi-agent AI architecture sets us apart, utilizing cutting-edge tech for 
                  real-time emotion detection and response, ensuring a truly interactive and 
                  immersive user experience.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Project Brief */}
          <div className="max-w-3xl mx-auto text-center mb-32">
            <div className="group relative bg-gradient-to-r from-gray-900/40 to-gray-800/40 backdrop-blur-sm border border-gray-600 rounded-3xl p-8 hover:border-cyan-400/50 transition-all duration-500 cursor-pointer overflow-hidden">
              {/* Animated background effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 animate-pulse" />
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
              </div>
              
              {/* Brief content */}
              <div className="relative z-10">
                <div className="text-xs font-mono text-gray-500 mb-4 group-hover:text-cyan-400 transition-colors">
                  {'// PROJECT_BRIEF.md'}
                </div>
                <p className="text-xl md:text-2xl font-light text-gray-200 leading-relaxed mb-4 group-hover:text-white transition-colors">
                  <span className="font-semibold bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent group-hover:from-white group-hover:to-gray-200">
                    Shogun AI
                  </span>{" "}
                  is an immersive 3D avatar chat application that combines VRM character models with intelligent AI conversation.
                </p>
                <p className="text-lg text-gray-400 group-hover:text-gray-300 transition-colors">
                  Experience seamless interaction in a beautiful virtual environment where technology meets human connection.
                </p>
                
                {/* Interactive elements */}
                <div className="flex justify-center items-center mt-6 space-x-4">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse group-hover:animate-bounce" />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse group-hover:animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse group-hover:animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
                
                {/* Click hint */}
                <div className="text-xs text-gray-600 group-hover:text-cyan-400 transition-colors mt-4 font-mono">
                  {'<click_to_explore />'}
                </div>
              </div>
              
              {/* Floating particles on hover */}
              <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-ping"
                    style={{
                      left: `${20 + (i * 10)}%`,
                      top: `${30 + (i % 3) * 20}%`,
                      animationDelay: `${i * 0.1}s`,
                      animationDuration: '2s'
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-32">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="group bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 text-center hover:border-gray-500 hover:bg-gray-800/50 transition-all duration-300 hover:scale-105 cursor-pointer"
              >
                <div className="text-3xl md:text-4xl font-black text-white mb-2 group-hover:animate-pulse">
                  {stat.number}
                </div>
                <div className="text-gray-400 text-sm font-medium mb-1">
                  {stat.label}
                </div>
                <div className="text-gray-400 group-hover:text-white group-hover:animate-bounce transition-colors">
                  {stat.icon}
                </div>
              </div>
            ))}
          </div>



          {/* Interactive Values */}
          <div className="max-w-4xl mx-auto mb-32">
            <h2 className="text-4xl font-bold text-center mb-16">
              <span className="bg-gradient-to-r from-gray-200 to-white bg-clip-text text-transparent">
                Our Core Values
              </span>
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { 
                  icon: (
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  ), 
                  title: "Innovation", 
                  desc: "Pushing the boundaries of what's possible in virtual interaction" 
                },
                { 
                  icon: (
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a4 4 0 004-4V5z" />
                    </svg>
                  ), 
                  title: "Creativity", 
                  desc: "Crafting beautiful, immersive experiences that inspire" 
                },
                { 
                  icon: (
                    <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  ), 
                  title: "Connection", 
                  desc: "Building bridges between people across the digital realm" 
                }
              ].map((value, i) => (
                <div
                  key={i}
                  className="group bg-gray-900/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 text-center hover:border-gray-500 hover:bg-gray-800/30 transition-all duration-300 cursor-pointer hover:scale-105"
                >
                  <div className="text-gray-400 group-hover:text-white mb-4 group-hover:animate-bounce transition-colors">
                    {value.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-gray-200">
                    {value.title}
                  </h3>
                  <p className="text-gray-400 group-hover:text-gray-300 transition-colors">
                    {value.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <div className="inline-block p-8 bg-gradient-to-r from-gray-900/50 to-black/50 backdrop-blur-sm border border-gray-700 rounded-3xl hover:border-gray-500 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-4 flex items-center justify-center gap-3">
                Ready to Create Something Epic?
                <svg className="w-6 h-6 text-orange-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2c1.1 0 2 .9 2 2 0 .74-.4 1.39-1 1.73v1.77l7 7-1.41 1.41L12 9.33l-6.59 6.58L4 14.5l7-7V5.73c-.6-.34-1-.99-1-1.73 0-1.1.9-2 2-2z"/>
                </svg>
              </h3>
              <p className="text-gray-400 mb-6 max-w-md">
                Let&apos;s build the future together. Hit us up and let&apos;s make something that changes the game.
              </p>
              <Link
                href="/chat"
                className="group inline-flex items-center px-8 py-4 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-all duration-300 hover:scale-105"
              >
                <span>Let&apos;s Talk</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
