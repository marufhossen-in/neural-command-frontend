import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-6">
    <div className="absolute inset-0" style={{
      background: 'radial-gradient(ellipse at 30% 50%, rgba(6,182,212,0.06) 0%, transparent 50%), radial-gradient(ellipse at 70% 50%, rgba(139,92,246,0.06) 0%, transparent 50%)'
    }} />
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative text-center"
    >
      <div className="text-8xl font-bold gradient-text mb-4 font-display">404</div>
      <h1 className="text-2xl font-bold text-[var(--text-base)] mb-2">Page Not Found</h1>
      <p className="text-[var(--text-muted)] mb-8 max-w-md">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div className="flex gap-4 justify-center">
        <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-accent to-purple-accent text-white font-semibold hover:opacity-90 transition">
          <Home size={18} /> Go Home
        </Link>
        <button onClick={() => window.history.back()} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-color)] text-[var(--text-base)] font-medium hover:bg-[var(--bg-surface)] transition">
          <ArrowLeft size={18} /> Go Back
        </button>
      </div>
    </motion.div>
  </div>
);

export default NotFoundPage;
