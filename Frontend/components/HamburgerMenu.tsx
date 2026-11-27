"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [menuParticles, setMenuParticles] = useState<Array<{
    left: string;
    top: string;
    delay: string;
    duration: string;
  }>>([]);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  // Initialize particles only on client side
  useEffect(() => {
    setIsMounted(true);
    setMenuParticles(
      [...Array(10)].map(() => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 5}s`,
        duration: `${3 + Math.random() * 4}s`,
      }))
    );
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  const handleNavigation = (href: string) => {
    toggleMenu();
    router.push(href);
  };

  const menuItems = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about" },
    { name: "Avatar Agent", href: "/chat" },
    { name: "Features", href: "/features" },
    { name: "Sign In", href: "/signin" },
  ];

  return (
    <>
      {/* Hamburger Button - Left Side Below Theme Toggle */}
      <button
        onClick={toggleMenu}
        className="fixed top-20 left-6 z-50 w-12 h-12 flex flex-col items-center justify-center gap-1 bg-gray-900/50 backdrop-blur-md rounded-full border-2 border-gray-600/50 hover:bg-gray-800/70 hover:border-gray-400/70 transition-all duration-300 group"
        aria-label="Toggle menu"
      >
        <span
          className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${isOpen ? "rotate-45 translate-y-1.5" : ""
            }`}
        />
        <span
          className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${isOpen ? "opacity-0" : ""
            }`}
        />
        <span
          className={`w-6 h-0.5 bg-white rounded-full transition-all duration-300 ${isOpen ? "-rotate-45 -translate-y-1.5" : ""
            }`}
        />
      </button>

      {/* Menu Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        onClick={toggleMenu}
      />

      {/* Menu Panel - Slides from Left */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-gradient-to-br from-black/95 via-gray-900/95 to-gray-800/95 backdrop-blur-xl z-40 shadow-2xl border-r border-gray-700/50 transform transition-transform duration-500 ease-out ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        {/* Decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-400/10 to-transparent pointer-events-none" />

        {/* Menu Content */}
        <div className="relative h-full flex flex-col p-8 pt-24">
          {/* Logo/Title */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 via-gray-300 to-gray-100 bg-clip-text text-transparent font-mono">
              Menu
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-gray-500 to-gray-300 rounded-full mt-2" />
          </div>

          {/* Menu Items */}
          <nav className="flex-1 space-y-2">
            {menuItems.map((item, index) => (
              <button
                key={item.name}
                onClick={() => handleNavigation(item.href)}
                className="w-full block group text-left"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative px-6 py-4 rounded-xl overflow-hidden transition-all duration-300 hover:bg-gray-800/50">
                  {/* Hover gradient effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-600/20 to-gray-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Glowing border effect */}
                  <div className="absolute inset-0 border-2 border-transparent group-hover:border-gray-400/50 rounded-xl transition-all duration-300" />

                  <span className="relative text-white text-lg font-medium group-hover:text-gray-200 transition-colors duration-300 flex items-center">
                    {item.name}
                    <svg
                      className="w-5 h-5 ml-auto transform group-hover:translate-x-2 transition-transform duration-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </div>
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="mt-auto pt-8 border-t border-gray-600/30">
            <p className="text-gray-400 text-sm text-center">
              © 2025 Avatar Realm
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <a
                href="#"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-800/50 border border-gray-600 hover:bg-gray-700/50 hover:border-gray-400 transition-all duration-300"
                aria-label="Twitter"
              >
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                </svg>
              </a>
              <a
                href="#"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-800/50 border border-gray-600 hover:bg-gray-700/50 hover:border-gray-400 transition-all duration-300"
                aria-label="GitHub"
              >
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Animated particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {isMounted && menuParticles.map((particle, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-gray-400/30 rounded-full animate-pulse"
              style={{
                left: particle.left,
                top: particle.top,
                animationDelay: particle.delay,
                animationDuration: particle.duration,
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
