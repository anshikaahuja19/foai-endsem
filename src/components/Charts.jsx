import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const CATEGORY_COLORS = {
  technology:  { bg: 'rgba(59,130,246,0.15)',  border: '#3b82f6' },
  science:     { bg: 'rgba(139,92,246,0.15)',  border: '#8b5cf6' },
  world:       { bg: 'rgba(6,182,212,0.15)',   border: '#06b6d4' },
  health:      { bg: 'rgba(16,185,129,0.15)',  border: '#10b981' },
  environment: { bg: 'rgba(245,158,11,0.15)',  border: '#f59e0b' },
};

export function SpeedChart({ speedHistory }) {
  const labels = speedHistory.map(s => s.time);
  const data = speedHistory.map(s => Math.round(s.speed));

  const chartData = {
    labels,
    datasets: [{
      label: 'ISS Speed (km/h)',
      data,
      borderColor: '#3b82f6',
      backgroundColor: 'rgba(59,130,246,0.1)',
      borderWidth: 2,
      pointRadius: 3,
      pointBackgroundColor: '#3b82f6',
      pointBorderColor: '#fff',
      pointBorderWidth: 1,
      tension: 0.4,
      fill: true,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#f0f4ff',
        bodyColor: '#94a3b8',
        borderColor: '#3b82f6',
        borderWidth: 1,
        callbacks: {
          label: ctx => `${ctx.parsed.y.toLocaleString()} km/h`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#64748b', maxTicksLimit: 6, font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#64748b', font: { size: 11 }, callback: v => `${v.toLocaleString()}` },
        min: 27000,
        max: 29000,
      },
    },
    animation: { duration: 500 },
  };

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{
          width: 36, height: 36, borderRadius: '10px',
          background: 'rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '18px',
        }}>⚡</div>
        <div>
          <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)' }}>ISS Speed Over Time</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Last {speedHistory.length} measurements (km/h)</p>
        </div>
      </div>
      <div style={{ height: '220px' }}>
        {speedHistory.length === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            Collecting data...
          </div>
        ) : (
          <Line data={chartData} options={options} />
        )}
      </div>
    </div>
  );
}

export function NewsDistributionChart({ articles, onCategoryClick }) {
  const categories = Object.keys(CATEGORY_COLORS);
  const counts = categories.map(c => (articles[c] || []).length);
  const total = counts.reduce((a, b) => a + b, 0);

  const chartData = {
    labels: categories.map(c => c.charAt(0).toUpperCase() + c.slice(1)),
    datasets: [{
      data: counts,
      backgroundColor: categories.map(c => CATEGORY_COLORS[c].bg),
      borderColor: categories.map(c => CATEGORY_COLORS[c].border),
      borderWidth: 2,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          padding: 12,
          font: { size: 11 },
          usePointStyle: true,
          pointStyleWidth: 8,
        },
      },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#f0f4ff',
        bodyColor: '#94a3b8',
        borderColor: '#3b82f6',
        borderWidth: 1,
        callbacks: {
          label: ctx => `${ctx.label}: ${ctx.parsed} articles (${total ? Math.round(ctx.parsed / total * 100) : 0}%)`,
        },
      },
    },
    onClick: (evt, elements) => {
      if (elements.length > 0 && onCategoryClick) {
        onCategoryClick(categories[elements[0].index]);
      }
    },
    animation: { animateRotate: true, duration: 800 },
  };

  return (
    <div className="card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{
          width: 36, height: 36, borderRadius: '10px',
          background: 'rgba(139,92,246,0.2)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '18px',
        }}>📊</div>
        <div>
          <h3 style={{ fontSize: '15px', fontFamily: 'var(--font-display)' }}>News Distribution</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Click a slice to filter articles</p>
        </div>
      </div>
      <div style={{ height: '220px' }}>
        {total === 0 ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            No data yet
          </div>
        ) : (
          <Doughnut data={chartData} options={options} />
        )}
      </div>
    </div>
  );
}
