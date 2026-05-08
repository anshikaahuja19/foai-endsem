import { useState, useEffect } from 'react';
import { useNews } from '../hooks/useNews';

const CATEGORY_META = {
  technology: { icon: '💻', color: '#3b82f6', label: 'Technology' },
  science:    { icon: '🔬', color: '#8b5cf6', label: 'Science' },
  world:      { icon: '🌍', color: '#06b6d4', label: 'World' },
  health:     { icon: '❤️', color: '#10b981', label: 'Health' },
  environment:{ icon: '🌿', color: '#f59e0b', label: 'Environment' },
};

function ArticleCard({ article }) {
  const [imgErr, setImgErr] = useState(false);
  const meta = CATEGORY_META[article.category] || CATEGORY_META.technology;
  const date = new Date(article.date);
  const dateStr = isNaN(date) ? 'Unknown date' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="card animate-slide-up" style={{ padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Image */}
      <div style={{
        height: '180px', background: `linear-gradient(135deg, ${meta.color}22, ${meta.color}44)`,
        position: 'relative', overflow: 'hidden', flexShrink: 0,
      }}>
        {article.image && !imgErr ? (
          <img
            src={article.image}
            alt={article.title}
            onError={() => setImgErr(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '48px', opacity: 0.5,
          }}>{meta.icon}</div>
        )}
        <div style={{
          position: 'absolute', top: '10px', left: '10px',
        }}>
          <span className="badge" style={{
            background: `${meta.color}33`, color: meta.color,
            border: `1px solid ${meta.color}55`, backdropFilter: 'blur(8px)',
          }}>
            {meta.icon} {meta.label}
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <h3 style={{
          fontSize: '14px', fontWeight: 600, lineHeight: 1.4,
          marginBottom: '8px', display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>{article.title}</h3>
        <p style={{
          fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5,
          display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical',
          overflow: 'hidden', flex: 1, marginBottom: '12px'
        }}>{article.description}</p>

        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '12px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <span>📰 {article.source}</span>
          <span>✍️ {article.author}</span>
          <span>📅 {dateStr}</span>
        </div>

        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary"
          id={`article-${article.id}`}
          style={{ width: '100%', justifyContent: 'center', fontSize: '13px', padding: '9px' }}
        >
          Read More →
        </a>
      </div>
    </div>
  );
}

function CategoryTab({ cat, active, onClick, articleCount }) {
  const meta = CATEGORY_META[cat];
  return (
    <button
      onClick={() => onClick(cat)}
      id={`tab-${cat}`}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '8px 16px', borderRadius: '8px', border: 'none',
        cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '13px', fontWeight: 500,
        transition: 'all 0.2s',
        background: active ? `${meta.color}22` : 'transparent',
        color: active ? meta.color : 'var(--text-secondary)',
        borderBottom: active ? `2px solid ${meta.color}` : '2px solid transparent',
      }}
    >
      <span>{meta.icon}</span>
      <span>{meta.label}</span>
      {articleCount > 0 && (
        <span style={{
          background: active ? meta.color : 'var(--border-color)',
          color: active ? 'white' : 'var(--text-muted)',
          borderRadius: '10px', padding: '1px 6px', fontSize: '10px',
        }}>{articleCount}</span>
      )}
    </button>
  );
}

export default function NewsDashboard() {
  const { articles, loading, errors, activeCategory, setActiveCategory, fetchCategory, categories } = useNews();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('date');

  useEffect(() => {
    fetchCategory(activeCategory);
  }, [activeCategory]);

  const currentArticles = articles[activeCategory] || [];
  const isLoading = loading[activeCategory];
  const error = errors[activeCategory];

  const filtered = currentArticles
    .filter(a =>
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.source.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sort === 'date') return new Date(b.date) - new Date(a.date);
      if (sort === 'source') return a.source.localeCompare(b.source);
      return 0;
    });

  return (
    <section id="news-dashboard" style={{ marginBottom: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '14px',
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '24px',
          }}>📰</div>
          <div>
            <h2 style={{ fontSize: '22px', fontFamily: 'var(--font-display)' }}>News Dashboard</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Latest headlines across categories</p>
          </div>
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => fetchCategory(activeCategory, true)}
          disabled={isLoading}
          id="news-refresh-btn"
        >
          <span style={{ display: 'inline-block', animation: isLoading ? 'spin 1s linear infinite' : 'none' }}>⟳</span>
          Refresh
        </button>
      </div>

      {/* Category Tabs */}
      <div style={{
        display: 'flex', gap: '4px', marginBottom: '16px',
        borderBottom: '1px solid var(--border-color)', overflowX: 'auto', paddingBottom: '0',
      }}>
        {categories.map(cat => (
          <CategoryTab
            key={cat} cat={cat}
            active={activeCategory === cat}
            onClick={setActiveCategory}
            articleCount={(articles[cat] || []).length}
          />
        ))}
      </div>

      {/* Search + Sort bar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px' }}>🔍</span>
          <input
            id="news-search"
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..."
            style={{
              width: '100%', padding: '10px 16px 10px 40px',
              background: 'var(--bg-card)', border: '1px solid var(--border-color)',
              borderRadius: '8px', color: 'var(--text-primary)',
              fontFamily: 'var(--font-sans)', fontSize: '14px', outline: 'none',
              transition: 'border-color 0.2s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent-blue)'}
            onBlur={e => e.target.style.borderColor = 'var(--border-color)'}
          />
        </div>
        <select
          id="news-sort"
          value={sort}
          onChange={e => setSort(e.target.value)}
          style={{
            padding: '10px 16px', background: 'var(--bg-card)',
            border: '1px solid var(--border-color)', borderRadius: '8px',
            color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', fontSize: '14px', cursor: 'pointer',
          }}
        >
          <option value="date">Sort by Date</option>
          <option value="source">Sort by Source</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          padding: '10px 16px', borderRadius: '8px', marginBottom: '16px',
          background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)',
          color: '#fbbf24', fontSize: '13px',
        }}>
          ⚠️ API unavailable — showing cached/sample data
        </div>
      )}

      {/* Articles Grid */}
      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="card" style={{ height: '380px' }}>
              <div className="skeleton" style={{ height: '180px', borderRadius: '0' }} />
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="skeleton" style={{ height: '14px' }} />
                <div className="skeleton" style={{ height: '14px', width: '80%' }} />
                <div className="skeleton" style={{ height: '10px', marginTop: '8px' }} />
                <div className="skeleton" style={{ height: '10px' }} />
                <div className="skeleton" style={{ height: '10px', width: '60%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          color: 'var(--text-muted)', fontSize: '14px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
          No articles found matching "{search}"
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {filtered.map(article => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </section>
  );
}
