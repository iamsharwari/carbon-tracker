import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calculator, 
  Target, 
  Trophy, 
  Leaf, 
  Sparkles,
  Award
} from 'lucide-react';

export default function Navbar({ points = 0, badgeCount = 0 }) {
  const location = useLocation();
  const [localPoints, setLocalPoints] = useState(points);
  const [localBadgeCount, setLocalBadgeCount] = useState(badgeCount);

  useEffect(() => {
    setLocalPoints(points);
  }, [points]);

  useEffect(() => {
    setLocalBadgeCount(badgeCount);
  }, [badgeCount]);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Calculator', path: '/calculator', icon: Calculator },
    { name: 'Goals & Badges', path: '/goals', icon: Target },
    { name: 'Eco Challenges', path: '/challenges', icon: Trophy },
    { name: 'Offset Projects', path: '/offsets', icon: Leaf },
  ];

  return (
    <aside style={styles.sidebar}>
      {/* Brand Header */}
      <div style={styles.brand}>
        <span style={styles.brandIcon}>🌱</span>
        <h1 style={styles.brandName} className="glow-text">EcoTrack</h1>
      </div>

      {/* User Quick Stats */}
      <div style={styles.statsCard}>
        <div style={styles.statRow}>
          <div style={styles.statIconBox}>
            <Sparkles size={16} color="#10b981" />
          </div>
          <div>
            <div style={styles.statLabel}>Eco Points</div>
            <div style={styles.statValue}>{localPoints} pts</div>
          </div>
        </div>
        
        <div style={{ ...styles.statRow, marginTop: '0.75rem' }}>
          <div style={{ ...styles.statIconBox, backgroundColor: 'rgba(20, 184, 166, 0.1)' }}>
            <Award size={16} color="#14b8a6" />
          </div>
          <div>
            <div style={styles.statLabel}>Badges Unlocked</div>
            <div style={styles.statValue}>{localBadgeCount}</div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav style={styles.nav}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.name} 
              to={item.path} 
              className={`nav-link ${isActive ? 'active' : ''}`}
              style={styles.navLinkOverride}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div style={styles.footer}>
        <div style={styles.footerText}>Living Carbon Neutral</div>
        <div style={styles.footerProgressContainer}>
          <div style={styles.footerProgressBar}></div>
        </div>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: '260px',
    backgroundColor: 'var(--bg-sidebar)',
    borderRight: '1px solid var(--border-light)',
    height: '100vh',
    position: 'fixed',
    top: 0,
    left: 0,
    display: 'flex',
    flexDirection: 'column',
    padding: '1.75rem 1.25rem',
    zIndex: 100,
    boxShadow: '4px 0 20px rgba(0, 0, 0, 0.3)',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '2rem',
    paddingLeft: '0.5rem',
  },
  brandIcon: {
    fontSize: '1.8rem',
  },
  brandName: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'var(--text-primary)',
    letterSpacing: '-0.02em',
  },
  statsCard: {
    backgroundColor: 'rgba(18, 30, 26, 0.4)',
    border: '1px solid var(--border-light)',
    borderRadius: 'var(--radius-md)',
    padding: '0.875rem 1rem',
    marginBottom: '2rem',
  },
  statRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  statIconBox: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  statValue: {
    fontSize: '1rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  navLinkOverride: {
    marginBottom: '0.625rem',
  },
  footer: {
    marginTop: 'auto',
    paddingTop: '1rem',
    borderTop: '1px solid rgba(16, 185, 129, 0.08)',
  },
  footerText: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    fontWeight: '500',
    marginBottom: '0.375rem',
    textAlign: 'center',
  },
  footerProgressContainer: {
    width: '100%',
    height: '4px',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: '2px',
    overflow: 'hidden',
  },
  footerProgressBar: {
    width: '60%',
    height: '100%',
    backgroundColor: 'var(--primary)',
    boxShadow: '0 0 8px var(--primary)',
  }
};
