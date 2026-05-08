import { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Header from './components/Header';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import Chatbot from './components/Chatbot';
import { SpeedChart, NewsDistributionChart } from './components/Charts';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import { getItem, setItem } from './utils/storage';
import './index.css';

function StarField() {
  const [stars, setStars] = useState([]);
  
  useEffect(() => {
    const generatedStars = Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1}px`,
      duration: `${Math.random() * 3 + 2}s`,
      delay: `${Math.random() * 5}s`,
    }));
    setStars(generatedStars);
  }, []);

  return (
    <div className="stars-container">
      {stars.map(star => (
        <div
          key={star.id}
          className="star"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            '--duration': star.duration,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => getItem('theme', 'dark'));
  const issData = useISS();
  const newsData = useNews();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <div style={{ minHeight: '100vh', background: 'transparent' }}>
      <StarField />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            fontSize: '13px',
          },
        }}
      />

      <Header theme={theme} toggleTheme={toggleTheme} />

      {/* Hero Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(139,92,246,0.08) 50%, rgba(6,182,212,0.08) 100%)',
        borderBottom: '1px solid var(--border-color)',
        padding: '32px 24px 28px',
        textAlign: 'center',
      }}>
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ fontSize: '13px', color: 'var(--accent-cyan)', fontWeight: 600, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}>
            ● Live Space Intelligence
          </div>
          <h1 style={{
            fontSize: 'clamp(28px, 5vw, 48px)',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #f0f4ff 0%, #93c5fd 40%, #a78bfa 70%, #67e8f9 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            lineHeight: 1.2,
            marginBottom: '12px',
          }}>
            ISS Mission Control Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6 }}>
            Track the International Space Station live, explore space news, and chat with our AI assistant — all powered by real-time data.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px' }}>

        {/* ISS Tracker */}
        <ISSTracker issData={issData} />

        {/* Charts Section */}
        <section id="charts" style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: 48, height: 48, borderRadius: '14px',
              background: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px',
            }}>📊</div>
            <div>
              <h2 style={{ fontSize: '22px', fontFamily: 'var(--font-display)' }}>Data Visualization</h2>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Real-time charts from live dashboard data</p>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
            <SpeedChart speedHistory={issData.speedHistory} />
            <NewsDistributionChart
              articles={newsData.articles}
              onCategoryClick={cat => {
                newsData.setActiveCategory(cat);
                document.getElementById('news-dashboard')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </div>
        </section>

        {/* News Dashboard */}
        <NewsDashboard newsData={newsData} />

      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid var(--border-color)',
        padding: '24px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        fontSize: '13px',
      }}>
        <p>🛸 ISS Mission Control — Live data from <a href="http://open-notify.org" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-blue)' }}>Open Notify API</a> · News from NewsData.io · AI via Hugging Face</p>
      </footer>

      {/* AI Chatbot */}
      <Chatbot issData={issData} newsData={newsData} />
    </div>
  );
}
