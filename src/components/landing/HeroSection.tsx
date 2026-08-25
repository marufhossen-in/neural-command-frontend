import React, { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Play, Sparkles } from 'lucide-react';

// Particle field canvas component
const ParticleField: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isDark = () => (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * (window.devicePixelRatio > 2 ? 2 : window.devicePixelRatio);
    canvas.height = canvas.offsetHeight * (window.devicePixelRatio > 2 ? 2 : window.devicePixelRatio);
    ctx.scale(window.devicePixelRatio > 2 ? 2 : window.devicePixelRatio, window.devicePixelRatio > 2 ? 2 : window.devicePixelRatio);

    const dark = isDark();
    const nodeColor = dark ? '6, 182, 212' : '8, 145, 178';
    const lineAlpha = dark ? 0.15 : 0.08;

    // Nodes
    const nodeCount = Math.min(80, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 12000));
    const nodes: Array<{ x: number; y: number; vx: number; vy: number; size: number }> = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 1,
      });
    }

    let animFrame: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

      // Update and draw connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > canvas.offsetWidth) a.vx *= -1;
        if (a.y < 0 || a.y > canvas.offsetHeight) a.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            const alpha = (1 - dist / 150) * lineAlpha;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${nodeColor}, ${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${nodeColor}, 0.6)`;
        ctx.fill();
      }

      animFrame = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animFrame);
  }, []);

  useEffect(() => {
    const cleanup = draw();
    const handleResize = () => draw();
    window.addEventListener('resize', handleResize);
    return () => {
      cleanup?.();
      window.removeEventListener('resize', handleResize);
    };
  }, [draw]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
};

export const HeroSection: React.FC = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 bg-[var(--bg-primary)]" />
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at 30% 20%, rgba(6,182,212,0.12) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(139,92,246,0.12) 0%, transparent 50%)'
      }} />
      <ParticleField />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-accent/10 border border-cyan-accent/20 text-cyan-accent text-sm font-medium mb-8">
            <Sparkles size={14} />
            AI-Powered DevOps Platform
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-5xl md:text-7xl font-bold text-[var(--text-base)] leading-tight mb-6 font-display"
        >
          Deploy with
          <span className="gradient-text"> Intelligence</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-lg md:text-xl text-[var(--text-muted)] max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          The AI DevOps command center that transforms how teams deploy, monitor, and manage infrastructure. 
          From pipeline automation to anomaly detection — all in one unified platform.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/signup"
            className="group flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-semibold text-base hover:opacity-90 transition-all shadow-lg shadow-cyan-accent/25"
          >
            Start Free Trial
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/features"
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-semibold text-base hover:bg-[var(--bg-surface)] transition-all"
          >
            <Play size={18} />
            See How It Works
          </Link>
        </motion.div>

        {/* Demo terminal */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-16 max-w-2xl mx-auto"
        >
          <div className="terminal-panel rounded-xl overflow-hidden shadow-2xl shadow-black/20">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--border-color)]">
              <div className="w-3 h-3 rounded-full bg-critical/60" />
              <div className="w-3 h-3 rounded-full bg-warning/60" />
              <div className="w-3 h-3 rounded-full bg-success/60" />
              <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">neural-command</span>
            </div>
            <div className="p-4 font-mono text-sm text-left space-y-2">
              <div className="flex gap-2">
                <span className="text-cyan-accent">$</span>
                <span className="text-[var(--text-base)]">nc deploy --env production --service api-gateway</span>
              </div>
              <div className="text-[var(--text-muted)]">
                <div>✓ Pipeline triggered: api-gateway-ci-cd</div>
                <div className="ml-2 text-success">✓ Lint passed (12s)</div>
                <div className="ml-2 text-success">✓ Tests passed (2m 34s)</div>
                <div className="ml-2 text-success">✓ Build completed (1m 12s)</div>
                <div className="ml-2 text-cyan-accent">⟳ Deploying to prod-us-east-1...</div>
                <div className="ml-2 text-success">✓ Health check passed</div>
                <div className="text-success font-semibold mt-1">Deployment successful! api-gateway v3.2.1 → production</div>
              </div>
              <div className="flex gap-2 mt-2">
                <span className="text-purple-accent">AI:</span>
                <span className="text-[var(--text-muted)]">Deployment 23% faster than average. No anomalies detected.</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
