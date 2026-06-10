import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Editor from './pages/Editor';
import Navbar from './components/Navbar';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Ambient background orbs */}
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />
        <div className="ambient-orb orb-3" />

        <Navbar />

        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/editor/:jobId" element={<Editor />} />
        </Routes>

        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1A1F35',
              color: '#F0F4FF',
              border: '1px solid rgba(124, 58, 237, 0.3)',
              borderRadius: '12px',
              fontFamily: "'Inter', sans-serif",
            },
            success: {
              iconTheme: { primary: '#00F5FF', secondary: '#080B14' },
            },
            error: {
              iconTheme: { primary: '#FF2D78', secondary: '#080B14' },
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
