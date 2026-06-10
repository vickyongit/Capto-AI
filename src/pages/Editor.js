import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';
import './Editor.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const PRESET_ANIMATIONS = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.5 },
  },
  word_by_word: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0 },
    transition: { duration: 0.25 },
  },
  typewriter: {
    initial: { opacity: 0, x: -10 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 10 },
    transition: { duration: 0.2 },
  },
  slide_up: {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { type: 'spring', stiffness: 260, damping: 20 },
  },
  pop: {
    initial: { opacity: 0, scale: 0.5 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.8 },
    transition: { type: 'spring', stiffness: 400, damping: 15 },
  },
  neon_glow: {
    initial: { opacity: 0, filter: 'blur(10px)' },
    animate: { opacity: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, filter: 'blur(10px)' },
    transition: { duration: 0.4 },
  },
};

function CaptionPreviewPlayer({ captions, preset, currentIndex, setCurrentIndex }) {
  const anim = PRESET_ANIMATIONS[preset] || PRESET_ANIMATIONS.fade;
  const caption = captions[currentIndex];

  useEffect(() => {
    if (!caption) return;
    const dur = caption.end_time - caption.start_time;
    const timer = setTimeout(() => {
      if (currentIndex < captions.length - 1) setCurrentIndex((i) => i + 1);
    }, dur * 1000);
    return () => clearTimeout(timer);
  }, [currentIndex, caption, captions.length, setCurrentIndex]);

  return (
    <div className="preview-player">
      <div className="preview-screen">
        <div className="preview-bg-grid" />
        <div className="preview-caption-area">
          <AnimatePresence mode="wait">
            {caption && (
              <motion.div
                key={currentIndex}
                className={`preview-caption preset-${preset}`}
                {...anim}
              >
                {caption.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="preview-controls">
          <button
            className="preview-btn"
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
          >‹ Prev</button>
          <span className="preview-counter">{currentIndex + 1} / {captions.length}</span>
          <button
            className="preview-btn"
            onClick={() => setCurrentIndex(Math.min(captions.length - 1, currentIndex + 1))}
          >Next ›</button>
        </div>
      </div>
    </div>
  );
}

function CaptionRow({ caption, index, onUpdate, isActive, onClick }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(caption.text);

  const save = () => {
    onUpdate(index, { ...caption, text });
    setEditing(false);
    toast.success('Caption saved');
  };

  return (
    <motion.div
      className={`caption-row ${isActive ? 'active' : ''}`}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02 }}
      onClick={onClick}
    >
      <div className="caption-idx">{index + 1}</div>
      <div className="caption-times">
        <span>{formatTime(caption.start_time)}</span>
        <span className="time-arrow">→</span>
        <span>{formatTime(caption.end_time)}</span>
      </div>
      <div className="caption-text-wrap">
        {editing ? (
          <div className="edit-area">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              className="caption-textarea"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="edit-actions">
              <button className="btn-save" onClick={(e) => { e.stopPropagation(); save(); }}>Save</button>
              <button className="btn-cancel" onClick={(e) => { e.stopPropagation(); setEditing(false); setText(caption.text); }}>Cancel</button>
            </div>
          </div>
        ) : (
          <span className="caption-text">{caption.text}</span>
        )}
      </div>
      {!editing && (
        <button
          className="caption-edit-btn"
          onClick={(e) => { e.stopPropagation(); setEditing(true); }}
        >✎</button>
      )}
    </motion.div>
  );
}

function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.round((seconds % 1) * 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)},${padMs(ms)}`;
}
const pad = (n) => String(n).padStart(2, '0');
const padMs = (n) => String(n).padStart(3, '0');

function generateSRT(captions) {
  return captions.map((c, i) =>
    `${i + 1}\n${formatTime(c.start_time)} --> ${formatTime(c.end_time)}\n${c.text}\n`
  ).join('\n');
}

export default function Editor() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [captions, setCaptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('captions');

  useEffect(() => {
    loadJob();
  }, [jobId]);

  const loadJob = async () => {
    try {
      const { data } = await axios.get(`${API}/api/jobs/${jobId}`);
      setJob(data.job);
      setCaptions(data.job.captions || []);
    } catch {
      toast.error('Could not load job');
    } finally {
      setLoading(false);
    }
  };

  const updateCaption = (index, updated) => {
    const next = [...captions];
    next[index] = updated;
    setCaptions(next);
  };

  const downloadSRT = () => {
    const srt = generateSRT(captions);
    const blob = new Blob([srt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${job?.filename || 'captions'}.srt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('SRT downloaded!');
  };

  const saveToDb = async () => {
    try {
      await axios.patch(`${API}/api/jobs/${jobId}`, { captions });
      toast.success('Saved to database');
    } catch {
      toast.error('Save failed');
    }
  };

  const runAIRefine = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    try {
      const { data } = await axios.post(`${API}/api/jobs/${jobId}/refine`, {
        prompt: aiPrompt,
        captions,
      });
      setCaptions(data.captions);
      toast.success('AI refinement applied!');
      setAiPrompt('');
    } catch {
      toast.error('AI refinement failed');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="editor-loading">
        <div className="loading-spinner" />
        <p>Loading editor…</p>
      </div>
    );
  }

  return (
    <div className="editor">
      <div className="editor-inner">
        {/* Header */}
        <motion.div
          className="editor-header"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <div className="editor-title">
            <h1>{job?.filename || 'Caption Editor'}</h1>
            <span className={`job-status ${job?.status}`}>{job?.status}</span>
          </div>
          <div className="editor-actions">
            <button className="btn-ghost" onClick={saveToDb}>💾 Save</button>
            <button className="btn-primary" onClick={downloadSRT}><span>⬇ Download SRT</span></button>
          </div>
        </motion.div>

        <div className="editor-layout">
          {/* Left: Preview */}
          <motion.div
            className="editor-left"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="editor-section-title">Preview</div>
            <CaptionPreviewPlayer
              captions={captions}
              preset={job?.preset || 'fade'}
              currentIndex={currentIndex}
              setCurrentIndex={setCurrentIndex}
            />

            {/* AI Refine */}
            <div className="ai-refine-panel glass-card">
              <div className="ai-panel-header">
                <span className="ai-icon">🤖</span>
                <div>
                  <h3>AI Caption Refiner</h3>
                  <p>Use LangChain to improve your captions</p>
                </div>
              </div>
              <textarea
                className="ai-textarea"
                placeholder="e.g. Fix grammar, shorten to 7 words per line, translate to Hindi, add punctuation…"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                rows={3}
              />
              <button
                className="btn-primary"
                onClick={runAIRefine}
                disabled={aiLoading || !aiPrompt.trim()}
                style={{ width: '100%' }}
              >
                <span>{aiLoading ? '⏳ Refining…' : '✦ Apply AI Refinement'}</span>
              </button>
            </div>
          </motion.div>

          {/* Right: Caption list */}
          <motion.div
            className="editor-right"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="caption-list-header">
              <span>{captions.length} captions</span>
              <div className="list-tabs">
                <button
                  className={`tab ${activeTab === 'captions' ? 'active' : ''}`}
                  onClick={() => setActiveTab('captions')}
                >Captions</button>
                <button
                  className={`tab ${activeTab === 'srt' ? 'active' : ''}`}
                  onClick={() => setActiveTab('srt')}
                >SRT Preview</button>
              </div>
            </div>

            {activeTab === 'captions' ? (
              <div className="caption-list">
                {captions.map((c, i) => (
                  <CaptionRow
                    key={i}
                    caption={c}
                    index={i}
                    onUpdate={updateCaption}
                    isActive={i === currentIndex}
                    onClick={() => setCurrentIndex(i)}
                  />
                ))}
              </div>
            ) : (
              <pre className="srt-preview">{generateSRT(captions)}</pre>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
