"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import HamburgerMenu from "../../components/HamburgerMenu";

export default function PricingPage() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [glitchText, setGlitchText] = useState("PRICING");
  const [particles, setParticles] = useState<Array<{left: string, top: string, delay: string, duration: string}>>([]);
  const [hoveredPlan, setHoveredPlan] = useState<string | null>(null);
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

  // Initialize particles and visibility
  useEffect(() => {
    const generatedParticles = [...Array(20)].map((_, i) => ({
      left: `${(i * 8.33) % 100}%`,
      top: `${(i * 9.09) % 100}%`,
      delay: `${(i * 0.25) % 3}s`,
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
    const originalText = "PRICING";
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

  const plans = [
    {
      name: "Freemium",
      description: "Basic features available for free",
      price: "Free",
      features: [
        "Basic 3D avatar interactions",
        "Limited conversation time",
        "Standard anime environments",
        "Community support",
        "Basic customization options"
      ],
      color: "from-purple-500/20 to-purple-600/20",
      borderColor: "border-purple-500/50",
      textColor: "text-purple-300",
      buttonColor: "bg-purple-500/20 border-purple-400/50 text-purple-300 hover:bg-purple-500/30"
    },
    {
      name: "Premium",
      description: "Enhanced avatars with advanced emotions",
      price: "$9.99/mo",
      features: [
        "Advanced emotion detection",
        "Premium avatar models",
        "Unlimited conversations",
        "High-quality environments",
        "Priority support",
        "Custom avatar creation"
      ],
      color: "from-cyan-500/20 to-cyan-600/20",
      borderColor: "border-cyan-500/50",
      textColor: "text-cyan-300",
      buttonColor: "bg-cyan-500/20 border-cyan-400/50 text-cyan-300 hover:bg-cyan-500/30",
      popular: true
    },
    {
      name: "Subscription",
      description: "Monthly access to exclusive content",
      price: "$19.99/mo",
      features: [
        "Everything in Premium",
        "Exclusive avatar collections",
        "Early access to features",
        "Multi-agent conversations",
        "Advanced customization",
        "VIP community access"
      ],
      color: "from-pink-500/20 to-pink-600/20",
      borderColor: "border-pink-500/50",
      textColor: "text-pink-300",
      buttonColor: "bg-pink-500/20 border-pink-400/50 text-pink-300 hover:bg-pink-500/30"
    },
    {
      name: "B2B Licensing",
      description: "API access for businesses seeking integration",
      price: "Custom",
      features: [
        "Full API access",
        "White-label solutions",
        "Custom integrations",
        "Enterprise support",
        "Unlimited usage",
        "Dedicated account manager"
      ],
      color: "from-orange-500/20 to-orange-600/20",
      borderColor: "border-orange-500/50",
      textColor: "text-orange-300",
      buttonColor: "bg-orange-500/20 border-orange-400/50 text-orange-300 hover:bg-orange-500/30"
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
              <span className="text-gray-500 text-sm font-mono">{'<Pricing>'}</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tight">
              <span className="bg-gradient-to-r from-white via-gray-300 to-gray-600 bg-clip-text text-transparent hover:from-gray-400 hover:via-white hover:to-gray-400 transition-all duration-500">
                {glitchText}
              </span>
            </h1>
            <div className="text-gray-500 text-sm font-mono">
              {'</Pricing>'}
            </div>
            <p className="text-xl text-gray-400 mt-8 max-w-2xl mx-auto">
              Choose the perfect plan for your avatar interaction journey
            </p>
          </div>

          {/* Business Model Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-300 to-cyan-300 bg-clip-text text-transparent">
                Shogun AI Business Model
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-3xl mx-auto">
              Flexible pricing options designed to scale with your needs, from individual users to enterprise solutions
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mb-20">
            {plans.map((plan, i) => (
              <div
                key={i}
                className={`group relative bg-gradient-to-br ${plan.color} backdrop-blur-sm border ${plan.borderColor} rounded-3xl p-8 transition-all duration-500 hover:scale-105 cursor-pointer overflow-hidden ${plan.popular ? 'ring-2 ring-cyan-400/50' : ''}`}
                onMouseEnter={() => setHoveredPlan(plan.name)}
                onMouseLeave={() => setHoveredPlan(null)}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-cyan-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                
                <div className="relative z-10">
                  <h3 className={`text-2xl font-bold ${plan.textColor} mb-2`}>
                    {plan.name}
                  </h3>
                  <p className="text-gray-400 text-sm mb-4">
                    {plan.description}
                  </p>
                  <div className="mb-6">
                    <span className="text-3xl font-bold text-white">
                      {plan.price}
                    </span>
                  </div>
                  
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, j) => (
                      <li key={j} className="flex items-start space-x-3">
                        <svg className={`w-5 h-5 ${plan.textColor} mt-0.5 flex-shrink-0`} fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-gray-300 text-sm">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  
                  <button className={`w-full px-6 py-3 border rounded-full font-semibold transition-all duration-300 group-hover:scale-105 ${plan.buttonColor}`}>
                    {plan.name === 'B2B Licensing' ? 'Contact Sales' : plan.name === 'Freemium' ? 'Get Started' : 'Subscribe Now'}
                  </button>
                </div>

                {/* Hover Effect */}
                {hoveredPlan === plan.name && (
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-100 transition-opacity duration-500" />
                )}
              </div>
            ))}
          </div>

          {/* Feature Comparison */}
          <div className="max-w-6xl mx-auto mb-20">
            <h3 className="text-3xl font-bold text-center mb-12">
              <span className="bg-gradient-to-r from-gray-200 to-white bg-clip-text text-transparent">
                Compare Features
              </span>
            </h3>
            <div className="bg-gray-900/30 backdrop-blur-sm border border-gray-700 rounded-3xl p-8 overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="py-4 text-white font-semibold">Features</th>
                    <th className="py-4 text-purple-300 font-semibold text-center">Freemium</th>
                    <th className="py-4 text-cyan-300 font-semibold text-center">Premium</th>
                    <th className="py-4 text-pink-300 font-semibold text-center">Subscription</th>
                    <th className="py-4 text-orange-300 font-semibold text-center">B2B</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { feature: "3D Avatar Interactions", free: "✓", premium: "✓", subscription: "✓", b2b: "✓" },
                    { feature: "Emotion Detection", free: "Basic", premium: "Advanced", subscription: "Advanced", b2b: "Full" },
                    { feature: "Conversation Time", free: "Limited", premium: "Unlimited", subscription: "Unlimited", b2b: "Unlimited" },
                    { feature: "Custom Avatars", free: "✗", premium: "✓", subscription: "✓", b2b: "✓" },
                    { feature: "API Access", free: "✗", premium: "✗", subscription: "✗", b2b: "Full" },
                    { feature: "White Label", free: "✗", premium: "✗", subscription: "✗", b2b: "✓" },
                  ].map((row, i) => (
                    <tr key={i} className="border-b border-gray-800">
                      <td className="py-3 text-gray-300">{row.feature}</td>
                      <td className="py-3 text-center text-gray-400">{row.free}</td>
                      <td className="py-3 text-center text-gray-400">{row.premium}</td>
                      <td className="py-3 text-center text-gray-400">{row.subscription}</td>
                      <td className="py-3 text-center text-gray-400">{row.b2b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="max-w-4xl mx-auto mb-20">
            <h3 className="text-3xl font-bold text-center mb-12">
              <span className="bg-gradient-to-r from-gray-200 to-white bg-clip-text text-transparent">
                Frequently Asked Questions
              </span>
            </h3>
            <div className="space-y-6">
              {[
                {
                  question: "Can I upgrade or downgrade my plan anytime?",
                  answer: "Yes! You can change your subscription plan at any time. Changes will be reflected in your next billing cycle."
                },
                {
                  question: "Is there a free trial for premium features?",
                  answer: "Yes, we offer a 7-day free trial for all premium plans. No credit card required for the trial period."
                },
                {
                  question: "What payment methods do you accept?",
                  answer: "We accept all major credit cards, PayPal, and for enterprise clients, we can arrange invoicing."
                },
                {
                  question: "Can I use my own avatar models?",
                  answer: "Premium and higher tiers support custom VRM avatar uploads. Our team can also help create custom avatars."
                }
              ].map((faq, i) => (
                <div key={i} className="bg-gray-900/30 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 hover:border-gray-500 transition-all duration-300">
                  <h4 className="text-lg font-semibold text-white mb-3">
                    {faq.question}
                  </h4>
                  <p className="text-gray-400">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center">
            <div className="inline-block p-8 bg-gradient-to-br from-gray-900/50 to-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-3xl hover:border-cyan-400/50 transition-all duration-500 group">
              <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-cyan-300 transition-colors">
                Ready to Start Your Journey?
              </h3>
              <p className="text-gray-400 mb-6 group-hover:text-gray-300 transition-colors max-w-md">
                Join thousands of users exploring the future of avatar interaction
              </p>
              <div className="flex justify-center items-center gap-4">
                <Link href="/" className="px-6 py-3 bg-cyan-500/20 border border-cyan-400/50 rounded-full text-cyan-300 font-semibold hover:bg-cyan-500/30 transition-all duration-300 hover:scale-105">
                  Try Demo
                </Link>
                <Link href="/features" className="px-6 py-3 bg-white/10 border border-gray-500 rounded-full text-gray-300 font-semibold hover:bg-white/20 transition-all duration-300 hover:scale-105">
                  View Features
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}