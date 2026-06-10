import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';
import './Dashboard.css';

const LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' },
  { code: 'pt', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
  { code: 'ru', name: 'Russian', flag: '🇷🇺' },
];

const PRESETS = [
  { id: 'fade', name: 'Fade In', color: '#7C3AED', icon: '✦' },
  { id: 'word_by_word', name: 'Word by Word', color: '#00F5FF', icon: '▶' },
  { id: 'typewriter', name: 'Typewriter', color: '#FF2D78', icon: '⌨' },
  { id: 'slide_up', name: 'Slide Up', color: '#F59E0B', icon: '↑' },
  { id: 'pop', name: 'Pop Bounce', color: '#10B981', icon: '●' },
  { id: 'neon_glow', name: 'Neon Glow', color: '#00F5FF', icon: '◈' },
];

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function UploadZone({ onFile, file }) {
  const onDrop = useCallback((accepted) => {
    if (accepted[0]) onFile(accepted[0]);
  }, [onFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': [], 'audio/*': [] },
    maxFiles: 1,
    maxSize: 500 * 1024 * 1024,
  });

  return (
    <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}>
      <input {...getInputProps()} />
      <AnimatePresence mode="wait">
        {file ? (
          <motion.div
            key="file"
            className="file-info"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="file-icon">
              {file.type.startsWith('video') ? '🎬' : '🎵'}
            </div>
            <div className="file-details">
              <span className="file-name">{file.name}</span>
              <span className="file-size">{(file.size / (1024 * 1024)).toFixed(1)} MB</span>
            </div>
            <button className="file-remove" onClick={(e) => { e.stopPropagation(); onFile(null); }}>✕</button>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            className="upload-prompt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="upload-icon-wrap">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <circle cx="24" cy="24" r="23" stroke="url(#upGrad)" strokeWidth="1.5" />
                <path d="M24 32V16M17 23l7-7 7 7" stroke="url(#upGrad2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <defs>
                  <linearGradient id="upGrad" x1="0" y1="0" x2="48" y2="48">
                    <stop stopColor="#7C3AED" /><stop offset="1" stopColor="#00F5FF" />
                  </linearGradient>
                  <linearGradient id="upGrad2" x1="17" y1="16" x2="31" y2="32">
                    <stop stopColor="#7C3AED" /><stop offset="1" stopColor="#00F5FF" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <p className="upload-title">
              {isDragActive ? 'Drop it here!' : 'Drop your video or audio'}
            </p>
            <p className="upload-sub">MP4, MOV, AVI, MP3, WAV, M4A · Up to 500MB</p>
            <span className="upload-browse">or click to browse</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProcessingModal({ progress, stage }) {
  const stages = ['Uploading file', 'Transcribing audio', 'Applying AI cleanup', 'Generating SRT'];
  return (
    <motion.div
      className="processing-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="processing-modal glass-card"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="processing-waveform">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.06}s` }} />
          ))}
        </div>
        <h3>Processing your file…</h3>
        <p className="processing-stage">{stages[stage] || 'Working on it…'}</p>
        <div className="progress-track">
          <motion.div
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <span className="progress-pct">{progress}%</span>
        <div className="processing-steps">
          {stages.map((s, i) => (
            <div key={i} className={`step-item ${i < stage ? 'done' : i === stage ? 'active' : ''}`}>
              <span className="step-dot" />
              <span>{s}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('en');
  const [preset, setPreset] = useState('fade');
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await axios.get(`${API}/api/jobs`);
      setJobs(data.jobs || []);
    } catch { /* offline mode */ }
  };

  const handleSubmit = async () => {
    if (!file) { toast.error('Please upload a file first.'); return; }
    setProcessing(true);
    setProgress(0);
    setStage(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);
    formData.append('preset', preset);

    try {
      // Simulate progress stages
      const tick = (p, s) => new Promise(r => setTimeout(() => { setProgress(p); setStage(s); r(); }, 600));
      await tick(15, 0);
      await tick(30, 1);

      const { data } = await axios.post(`${API}/api/transcribe`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded / e.total) * 30) + 30;
          setProgress(Math.min(pct, 60));
        },
      });

      await tick(80, 2);
      await tick(95, 3);
      setProgress(100);

      setTimeout(() => {
        setProcessing(false);
        toast.success('Captions ready!');
        navigate(`/editor/${data.job_id}`);
      }, 600);
    } catch (err) {
      setProcessing(false);
      toast.error(err.response?.data?.error || 'Processing failed. Check your API key in backend .env');
    }
  };

  return (
    <div className="dashboard">
      <AnimatePresence>
        {processing && <ProcessingModal progress={progress} stage={stage} />}
      </AnimatePresence>

      <div className="dashboard-inner">
        <motion.div
          className="dash-header"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1>New Caption Job</h1>
          <p>Upload a file, pick your language and style — we handle the rest.</p>
        </motion.div>

        <div className="dash-layout">
          {/* Left: Config */}
          <motion.div
            className="config-panel"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
          >
            {/* Upload */}
            <div className="panel-section">
              <h2 className="panel-label">1. Upload Media</h2>
              <UploadZone onFile={setFile} file={file} />
            </div>

            {/* Language */}
            <div className="panel-section">
              <h2 className="panel-label">2. Select Language</h2>
              <div className="language-grid">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    className={`lang-btn ${language === lang.code ? 'selected' : ''}`}
                    onClick={() => setLanguage(lang.code)}
                  >
                    <span className="lang-flag">{lang.flag}</span>
                    <span>{lang.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Preset */}
            <div className="panel-section">
              <h2 className="panel-label">3. Animation Preset</h2>
              <div className="preset-picker">
                {PRESETS.map((p) => (
                  <motion.button
                    key={p.id}
                    className={`preset-btn ${preset === p.id ? 'selected' : ''}`}
                    style={{ '--pc': p.color }}
                    onClick={() => setPreset(p.id)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <span className="preset-ico">{p.icon}</span>
                    <span>{p.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            <motion.button
              className="btn-primary btn-generate"
              onClick={handleSubmit}
              disabled={!file || processing}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span>{processing ? 'Processing…' : '✦ Generate Captions'}</span>
            </motion.button>
          </motion.div>

          {/* Right: Job History */}
          <motion.div
            className="history-panel"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
          >
            <h2 className="panel-label">Recent Jobs</h2>
            {jobs.length === 0 ? (
              <div className="history-empty glass-card">
                <span>🎬</span>
                <p>No jobs yet. Upload something to get started.</p>
              </div>
            ) : (
              <div className="history-list">
                {jobs.map((job, i) => (
                  <motion.div
                    key={job._id}
                    className="job-card glass-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    onClick={() => navigate(`/editor/${job._id}`)}
                  >
                    <div className="job-icon">
                      {job.file_type === 'video' ? '🎬' : '🎵'}
                    </div>
                    <div className="job-info">
                      <span className="job-name">{job.filename}</span>
                      <span className="job-meta">
                        {job.language?.toUpperCase()} · {job.preset?.replace('_', ' ')} · {new Date(job.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <span className={`job-status ${job.status}`}>{job.status}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
