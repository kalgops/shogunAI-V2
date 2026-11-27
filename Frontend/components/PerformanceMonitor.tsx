"use client";

import { useEffect, useState } from 'react';

interface PerformanceStats {
  fps: number;
  memory: number;
  loadTime: number;
}

export default function PerformanceMonitor({ enabled = false }: { enabled?: boolean }) {
  const [stats, setStats] = useState<PerformanceStats>({ fps: 0, memory: 0, loadTime: 0 });

  useEffect(() => {
    if (!enabled) return;

    let frameCount = 0;
    let lastTime = performance.now();
    let animationId: number;

    const updateStats = () => {
      const now = performance.now();
      frameCount++;

      if (now - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (now - lastTime));
        const memory = 'memory' in performance ? 
          Math.round((performance as any).memory.usedJSHeapSize / 1024 / 1024) : 0;
        
        setStats(prev => ({ ...prev, fps, memory }));
        
        frameCount = 0;
        lastTime = now;
      }

      animationId = requestAnimationFrame(updateStats);
    };

    // Measure initial load time
    const loadTime = Math.round(performance.now());
    setStats(prev => ({ ...prev, loadTime }));

    updateStats();

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fixed top-4 right-4 bg-black/80 text-white p-3 rounded-lg text-sm font-mono z-50">
      <div>FPS: {stats.fps}</div>
      <div>Memory: {stats.memory}MB</div>
      <div>Load: {stats.loadTime}ms</div>
    </div>
  );
}