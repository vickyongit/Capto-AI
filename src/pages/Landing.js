import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import './Landing.css';

const ANIMATION_PRESETS = [
  { id: 'fade', name: 'Fade In', color: '#7C3AED', desc: 'Smooth fade transition' },
  { id: 'word', name: 'Word by Word', color: '#00F5FF', desc: 'Viral karaoke style' },
  { id: 'typewriter', name: 'Typewriter', color: '#FF2D78', desc: 'Character reveal' },
  { id: 'slide', name: 'Slide Up', color: '#F59E0B', desc: 'Modern slide in' },
  { id: 'pop', name: 'Pop Bounce', color: '#10B981', desc: 'Dynamic bounce' },
  { id: 'glow', name: 'Neon Glow', color: '#00F5FF', desc: 'Electric highlight' },
];

const FEATURES = [
  {
    icon: '⚡',
    title: 'Whisper-Powered Transcription',
    desc: 'Industry-leading accuracy with OpenAI Whisper. Handles accents, background noise, and fast speech effortlessly.',
  },
  {
    icon: '🌍',
    title: '90+ Languages',
    desc: 'Transcribe and translate captions into over 90 languages with a single click.',
  },
  {
    icon: '🎨',
    title: '6 Animation Presets',
    desc: 'From subtle fades to viral word-by-word reveals — make your content pop.',
  },
  {
    icon: '📄',
    title: 'SRT Export',
    desc: 'Industry-standard SRT files compatible with YouTube, Premiere Pro, DaVinci, and more.',
  },
  {
    icon: '🤖',
    title: 'LangChain Smart Edit',
    desc: 'AI-powered caption refinement: fix grammar, improve clarity, adjust reading speed.',
  },
  {
    icon: '🗄️',
    title: 'Project History',
    desc: 'All your caption jobs saved in MongoDB — access, edit, re-export anytime.',
  },
];

function WaveformHero() {
  const bars = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="waveform-hero">
      {bars.map((i) => (
        <div
          key={i}
          className="wave-bar"
          style={{
            animationDelay: `${(i * 0.04) % 1.2}s`,
            height: `${20 + Math.sin(i * 0.4) * 30 + Math.random() * 20}px`,
          }}
        />
      ))}
    </div>
  );
}

function CaptionPreview() {
  const words = ['Making', 'captions', 'that', 'actually', 'slap.'];
  return (
    <div className="caption-preview-demo">
      <div className="demo-video-frame">
        <div className="demo-video-bg" />
        <div className="demo-caption-overlay">
          {words.map((word, i) => (
            <motion.span
              key={i}
              className="demo-word"
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: i * 0.18 + 1,
                duration: 0.3,
                type: 'spring',
                stiffness: 300,
              }}
            >
              {word}
            </motion.span>
          ))}
        </div>
        <div className="demo-waveform-bottom">
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} className="wave-bar-sm" style={{ animationDelay: `${i * 0.06}s` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ feature, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      className="feature-card glass-card"
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="feature-icon">{feature.icon}</div>
      <h3>{feature.title}</h3>
      <p>{feature.desc}</p>
    </motion.div>
  );
}

function PresetCard({ preset, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      className="preset-card glass-card"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      style={{ '--preset-color': preset.color }}
    >
      <div className="preset-dot" />
      <span className="preset-name">{preset.name}</span>
      <span className="preset-desc">{preset.desc}</span>
    </motion.div>
  );
}

export default function Landing() {
  return (
    <div className="landing">
      {/* HERO */}
      <section className="hero-section">
        <motion.div
          className="hero-badge"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <span className="badge-dot" />
          <span>Powered by Whisper + LangChain</span>
        </motion.div>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
        >
          Captions that
          <br />
          <span className="gradient-text">move people.</span>
        </motion.h1>

        <motion.p
          className="hero-subtitle"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Upload any video or audio. Get AI-generated captions in 90+ languages
          with stunning animation presets — exported as SRT in seconds.
        </motion.p>

        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
        >
          <Link to="/dashboard">
            <button className="btn-primary btn-large">
              <span>Generate Captions Free</span>
            </button>
          </Link>
          <button className="btn-ghost btn-large">Watch Demo</button>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        >
          <WaveformHero />
          <CaptionPreview />
        </motion.div>

        <div className="hero-stats">
          {[
            { val: '90+', label: 'Languages' },
            { val: '6', label: 'Animation Styles' },
            { val: '99%', label: 'Accuracy' },
            { val: '<30s', label: 'Processing Time' },
          ].map((s, i) => (
            <motion.div
              key={i}
              className="stat-item"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 + i * 0.1 }}
            >
              <span className="stat-val gradient-text">{s.val}</span>
              <span className="stat-label">{s.label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="section-header">
          <span className="section-eyebrow">Everything you need</span>
          <h2 className="section-title">Built for creators who ship.</h2>
        </div>
        <div className="features-grid">
          {FEATURES.map((f, i) => <FeatureCard key={i} feature={f} index={i} />)}
        </div>
      </section>

      {/* PRESETS */}
      <section className="presets-section">
        <div className="section-header">
          <span className="section-eyebrow">Animation Presets</span>
          <h2 className="section-title">Pick your style. Keep your vibe.</h2>
          <p className="section-sub">Every preset exports clean SRT with style metadata for your editor.</p>
        </div>
        <div className="presets-grid">
          {ANIMATION_PRESETS.map((p, i) => <PresetCard key={p.id} preset={p} index={i} />)}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-section">
        <motion.div
          className="cta-card glass-card"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>Start captioning in under 60 seconds.</h2>
          <p>No credit card. No signup friction. Just results.</p>
          <Link to="/dashboard">
            <button className="btn-primary btn-large">
              <span>Open Dashboard →</span>
            </button>
          </Link>
        </motion.div>
      </section>

      <footer className="footer">
        <div className="footer-logo">
          <span className="logo-text">Capto <span className="logo-ai">AI</span></span>
        </div>
        <p>© 2025 Capto AI. Built with ❤️ using React + Python + LangChain.</p>
      </footer>
    </div>
  );
}
