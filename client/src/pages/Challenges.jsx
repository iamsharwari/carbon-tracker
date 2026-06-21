import React, { useEffect, useState } from 'react';
import { 
  Trophy, 
  Users, 
  Flame, 
  CheckCircle, 
  Calendar, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  Award
} from 'lucide-react';

export default function Challenges({ userPoints = 0, onPointsUpdate }) {
  const [challenges, setChallenges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingCh, setLoadingCh] = useState(true);
  const [loadingLb, setLoadingLb] = useState(true);
  const [error, setError] = useState('');
  
  // Animation notification
  const [completionMessage, setCompletionMessage] = useState('');

  const fetchChallenges = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/challenges');
      const data = await response.json();
      if (response.ok) {
        setChallenges(data);
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
      setError('Connection failed. Make sure the server is online.');
    } finally {
      setLoadingCh(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/challenges/leaderboard');
      const data = await response.json();
      if (response.ok) {
        setLeaderboard(data);
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoadingLb(false);
    }
  };

  useEffect(() => {
    fetchChallenges();
    fetchLeaderboard();
  }, [userPoints]);

  const handleEnroll = async (challengeId) => {
    try {
      const response = await fetch('http://localhost:5000/api/challenges/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId })
      });
      const data = await response.json();
      
      if (response.ok) {
        // Refetch challenges to reflect changes
        fetchChallenges();
        fetchLeaderboard();
      }
    } catch (err) {
      console.error('Enroll error:', err);
    }
  };

  const handleComplete = async (challengeId, challengeTitle, points) => {
    try {
      const response = await fetch('http://localhost:5000/api/challenges/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId })
      });
      const data = await response.json();

      if (response.ok) {
        setCompletionMessage(`🎉 Completed "${challengeTitle}"! Earned +${points} Eco Points!`);
        setTimeout(() => setCompletionMessage(''), 4000);
        
        fetchChallenges();
        fetchLeaderboard();
        if (onPointsUpdate) onPointsUpdate(); // Refresh user details in App
      }
    } catch (err) {
      console.error('Completion error:', err);
    }
  };

  return (
    <div className="fade-in" style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>Eco Challenges & Leaderboard</h2>
          <p style={styles.subtitle}>Join global eco actions, earn points, and climb the leaderboards.</p>
        </div>
      </header>

      {/* Completion Alert */}
      {completionMessage && (
        <div style={styles.successBanner} className="fade-in">
          <Sparkles size={20} color="#052e16" />
          <span style={{ fontWeight: '700' }}>{completionMessage}</span>
        </div>
      )}

      {/* Dual Layout */}
      <div style={styles.mainGrid}>
        
        {/* Challenges section */}
        <div style={styles.sectionCol}>
          <h3 style={styles.sectionTitle}>Available Challenges</h3>
          {loadingCh ? (
            <div style={styles.loading}>Loading challenges...</div>
          ) : (
            <div style={styles.challengesList}>
              {challenges.map((ch) => (
                <div key={ch.id} className="glass-card" style={styles.challengeCard}>
                  <div style={styles.challengeMeta}>
                    <span style={{
                      ...styles.categoryBadge,
                      borderColor: ch.category === 'transportation' ? 'var(--color-transport)' : ch.category === 'electricity' ? 'var(--color-electricity)' : ch.category === 'food' ? 'var(--color-food)' : 'var(--color-waste)',
                      color: ch.category === 'transportation' ? 'var(--color-transport)' : ch.category === 'electricity' ? 'var(--color-electricity)' : ch.category === 'food' ? 'var(--color-food)' : 'var(--color-waste)'
                    }}>
                      {ch.category}
                    </span>
                    <span style={styles.durationBadge}>
                      <Calendar size={12} style={{ marginRight: '0.25rem' }} /> {ch.days} {ch.days === 1 ? 'day' : 'days'}
                    </span>
                  </div>

                  <h4 style={styles.challengeTitle}>{ch.title}</h4>
                  <p style={styles.challengeDesc}>{ch.description}</p>

                  <div style={styles.challengeFooter}>
                    <div style={styles.pointsDisplay}>
                      <Flame size={16} color="var(--warning)" />
                      <span style={styles.pointsNumber}>+{ch.points} pts</span>
                    </div>

                    {ch.isCompleted ? (
                      <span style={styles.completedTag}>
                        <CheckCircle size={16} color="var(--success)" /> Completed
                      </span>
                    ) : ch.isEnrolled ? (
                      <button 
                        onClick={() => handleComplete(ch.id, ch.title, ch.points)} 
                        style={styles.completeBtn}
                      >
                        Check-in Completion
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleEnroll(ch.id)} 
                        style={styles.enrollBtn}
                        className="glow-btn"
                      >
                        Join Challenge
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Leaderboard section */}
        <div style={styles.sectionCol}>
          <h3 style={styles.sectionTitle}>Community Leaderboard</h3>
          <div className="glass-card" style={styles.leaderboardBox}>
            {loadingLb ? (
              <div style={styles.loading}>Loading leaderboard...</div>
            ) : (
              <table className="eco-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Rank</th>
                    <th>User</th>
                    <th>Badges</th>
                    <th style={{ textAlign: 'right' }}>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row) => (
                    <tr 
                      key={row.name}
                      style={row.isCurrentUser ? styles.highlightedRow : {}}
                    >
                      <td style={{ fontWeight: '700' }}>
                        {row.rank === 1 ? '🥇' : row.rank === 2 ? '🥈' : row.rank === 3 ? '🥉' : `#${row.rank}`}
                      </td>
                      <td style={{ fontWeight: row.isCurrentUser ? '700' : '500' }}>
                        {row.name}
                      </td>
                      <td>
                        <div style={styles.badgeIconsList}>
                          {row.badges.map(b => (
                            <span 
                              key={b} 
                              title={b} 
                              style={styles.smallBadgeIcon}
                            >
                              {b === 'Eco Rookie' ? '🌱' : b === 'Green Traveler' ? '🚲' : b === 'Energy Saver' ? '⚡' : b === 'Waste Minimizer' ? '♻️' : '🦸'}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: '700', color: 'var(--primary)' }}>
                        {row.points} pts
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '2.5rem',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#fff',
  },
  subtitle: {
    color: 'var(--text-secondary)',
    marginTop: '0.25rem',
  },
  successBanner: {
    backgroundColor: 'var(--primary)',
    color: '#052e16',
    padding: '1rem 1.5rem',
    borderRadius: 'var(--radius-sm)',
    marginBottom: '2rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '5fr 4fr',
    gap: '2.5rem',
  },
  sectionCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#fff',
  },
  loading: {
    padding: '2rem',
    textAlign: 'center',
    color: 'var(--text-secondary)',
  },
  challengesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  challengeCard: {
    padding: '1.5rem',
  },
  challengeMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  categoryBadge: {
    fontSize: '0.65rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
    border: '1px solid',
  },
  durationBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  challengeTitle: {
    fontSize: '1.15rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '0.5rem',
  },
  challengeDesc: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
    marginBottom: '1.5rem',
  },
  challengeFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1rem',
  },
  pointsDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  },
  pointsNumber: {
    fontWeight: '700',
    fontSize: '0.95rem',
    color: 'var(--warning)',
  },
  completedTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: 'var(--success)',
  },
  enrollBtn: {
    border: 'none',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    borderRadius: '6px',
  },
  completeBtn: {
    background: 'none',
    border: '1px solid var(--primary)',
    color: 'var(--primary)',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: 'var(--primary-glow)',
    }
  },
  leaderboardBox: {
    padding: '0.75rem !important',
  },
  highlightedRow: {
    backgroundColor: 'var(--primary-glow)',
    borderLeft: '4px solid var(--primary)',
  },
  badgeIconsList: {
    display: 'flex',
    gap: '0.25rem',
  },
  smallBadgeIcon: {
    fontSize: '1.1rem',
    display: 'inline-block',
  }
};
