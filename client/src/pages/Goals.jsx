import React, { useEffect, useState } from 'react';
import { 
  Target, 
  Award, 
  Calendar, 
  Plus, 
  Sparkles, 
  TrendingDown,
  Info,
  CheckCircle,
  XCircle,
  HelpCircle
} from 'lucide-react';

const ALL_BADGES = [
  { id: 'Eco Rookie', name: 'Eco Rookie', icon: '🌱', desc: 'Logged your very first carbon footprint entry in EcoTrack.' },
  { id: 'Green Traveler', name: 'Green Traveler', icon: '🚲', desc: 'Logged a day with zero personal car travel and used eco transport.' },
  { id: 'Energy Saver', name: 'Energy Saver', icon: '⚡', desc: 'Daily electricity carbon emissions footprint kept under 3.0 kg.' },
  { id: 'Waste Minimizer', name: 'Waste Minimizer', icon: '♻️', desc: 'Produced less than 2 kg of waste and composted/recycled.' },
  { id: 'Climate Hero', name: 'Climate Hero', icon: '🦸', desc: 'Achieved an overall daily carbon footprint of less than 5.0 kg.' }
];

export default function Goals({ userBadges = [], onGoalCreated }) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [category, setCategory] = useState('overall');
  const [reduction, setReduction] = useState('10');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7); // Default to a 7-day goal
    return d.toISOString().split('T')[0];
  });
  const [creating, setCreating] = useState(false);

  const fetchGoals = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/goals');
      const data = await response.json();
      if (response.ok) {
        setGoals(data);
      } else {
        setError(data.error || 'Failed to load goals.');
      }
    } catch (err) {
      console.error('Error fetching goals:', err);
      setError('Connection failed. Make sure the server is online.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [userBadges]);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          targetReduction: parseFloat(reduction),
          startDate,
          endDate
        })
      });
      const data = await response.json();

      if (response.ok) {
        setShowForm(false);
        fetchGoals();
        if (onGoalCreated) onGoalCreated();
      } else {
        setError(data.error || 'Failed to create goal.');
      }
    } catch (err) {
      console.error('Goal creation error:', err);
      setError('Failed to contact database.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fade-in" style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>Goals & Achievements</h2>
          <p style={styles.subtitle}>Set reduction targets, track progress, and unlock rewards.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)} 
          style={styles.newGoalBtn}
          className="glow-btn"
        >
          <Plus size={18} color="#052e16" />
          <span>New Goal</span>
        </button>
      </header>

      {/* Goal Creation Form */}
      {showForm && (
        <div style={styles.formCard} className="glass-card fade-in">
          <h3 style={{ fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={20} color="var(--primary)" /> Configure Carbon Goal
          </h3>
          <form onSubmit={handleCreateGoal} style={styles.formGrid}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)} 
                className="form-select"
              >
                <option value="overall">Overall Footprint (All)</option>
                <option value="transportation">Transportation</option>
                <option value="electricity">Electricity</option>
                <option value="food">Diet / Food</option>
                <option value="waste">Waste Output</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Target Reduction (%)</label>
              <select 
                value={reduction} 
                onChange={(e) => setReduction(e.target.value)} 
                className="form-select"
              >
                <option value="5">5% Reduction</option>
                <option value="10">10% Reduction (Recommended)</option>
                <option value="15">15% Reduction</option>
                <option value="20">20% Reduction</option>
                <option value="30">30% Reduction (Aggressive)</option>
                <option value="50">50% Reduction (Extreme)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input 
                type="date" 
                value={startDate} 
                onChange={(e) => setStartDate(e.target.value)} 
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">End Date</label>
              <input 
                type="date" 
                value={endDate} 
                onChange={(e) => setEndDate(e.target.value)} 
                className="form-input"
              />
            </div>

            <div style={styles.formButtons}>
              <button 
                type="button" 
                onClick={() => setShowForm(false)} 
                style={styles.cancelBtn}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={creating}
                style={styles.submitBtn}
                className="glow-btn"
              >
                {creating ? 'Saving...' : 'Activate Goal'}
              </button>
            </div>
          </form>
          {error && <div style={styles.formError}>{error}</div>}
        </div>
      )}

      {/* Main Grid: Goals & Badges Showcase */}
      <div style={styles.mainGrid}>
        
        {/* Goals Tracker */}
        <div style={styles.cardCol}>
          <h3 style={styles.sectionTitle}>Active & Past Goals</h3>
          {loading ? (
            <div style={styles.innerLoading}>Loading goals...</div>
          ) : goals.length === 0 ? (
            <div style={styles.emptyState} className="glass-card">
              <Target size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
              <div style={{ fontWeight: '600' }}>No active goals</div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Create a carbon reduction goal to start tracking progress.
              </p>
            </div>
          ) : (
            <div style={styles.goalsList}>
              {goals.map((goal) => {
                const isCompleted = goal.status === 'completed';
                const isFailed = goal.status === 'failed';
                const percent = Math.min(100, Math.round((goal.currentValue / goal.targetReduction) * 100));

                return (
                  <div key={goal._id} className="glass-card" style={styles.goalCard}>
                    <div style={styles.goalHeader}>
                      <div>
                        <span style={styles.goalCategoryBadge}>{goal.category}</span>
                        <h4 style={styles.goalTitle}>Reduce by {goal.targetReduction}%</h4>
                      </div>
                      <div style={styles.goalStatusBox}>
                        {isCompleted && (
                          <span style={{ ...styles.statusTag, color: 'var(--success)', backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                            <CheckCircle size={12} /> Completed (+200 pts)
                          </span>
                        )}
                        {isFailed && (
                          <span style={{ ...styles.statusTag, color: 'var(--danger)', backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                            <XCircle size={12} /> Expired / Failed
                          </span>
                        )}
                        {goal.status === 'active' && (
                          <span style={{ ...styles.statusTag, color: 'var(--warning)', backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                            <Calendar size={12} /> Active
                          </span>
                        )}
                      </div>
                    </div>

                    <div style={styles.goalDates}>
                      <span>Start: {goal.startDate}</span>
                      <span>Target End: {goal.endDate}</span>
                    </div>

                    {/* Progress Bar */}
                    <div style={styles.progressSection}>
                      <div style={styles.progressLabels}>
                        <span>Reduction progress</span>
                        <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
                          {goal.currentValue}% / {goal.targetReduction}%
                        </span>
                      </div>
                      <div style={styles.progressBarBg}>
                        <div style={{ 
                          ...styles.progressBarFill, 
                          width: `${percent}%`,
                          backgroundColor: isCompleted ? 'var(--success)' : isFailed ? 'var(--danger)' : 'var(--primary)'
                        }}></div>
                      </div>
                    </div>

                    <div style={styles.goalSummaryMath}>
                      <Info size={14} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Baseline limit: <strong>{goal.startValue} kg</strong>. Target max avg: <strong>{goal.targetValue} kg</strong>.
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Badges Cabinet */}
        <div style={styles.cardCol}>
          <h3 style={styles.sectionTitle}>Eco Badge Cabinet</h3>
          <div className="glass-card" style={styles.badgeCabinet}>
            <div style={styles.badgeIntro}>
              <Award size={20} color="var(--secondary)" />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Earn badges and get <strong>+50 Eco Points</strong> per achievement.
              </span>
            </div>
            
            <div style={styles.badgeGrid}>
              {ALL_BADGES.map((badge) => {
                const isUnlocked = userBadges.includes(badge.id);
                return (
                  <div 
                    key={badge.id}
                    style={{
                      ...styles.badgeCell,
                      borderColor: isUnlocked ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                      background: isUnlocked ? 'radial-gradient(circle, rgba(16, 185, 129, 0.12) 0%, rgba(8, 13, 11, 0.3) 100%)' : 'rgba(8, 13, 11, 0.2)'
                    }}
                  >
                    <div style={{
                      ...styles.badgeEmoji,
                      filter: isUnlocked ? 'none' : 'grayscale(100%) opacity(30%)',
                      transform: isUnlocked ? 'scale(1.1)' : 'scale(0.95)'
                    }}>
                      {badge.icon}
                    </div>
                    <div>
                      <h4 style={{ 
                        fontWeight: '700', 
                        fontSize: '0.95rem',
                        color: isUnlocked ? 'var(--primary)' : 'var(--text-secondary)'
                      }}>{badge.name}</h4>
                      <p style={styles.badgeDesc}>{badge.desc}</p>
                      <div style={{ 
                        ...styles.unlockedStatus, 
                        color: isUnlocked ? 'var(--success)' : 'var(--text-muted)' 
                      }}>
                        {isUnlocked ? '🌟 Unlocked (+50 pts)' : '🔒 Locked'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  newGoalBtn: {
    border: 'none',
  },
  formCard: {
    padding: '2rem',
    marginBottom: '2.5rem',
    border: '1px solid var(--border-medium)',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.25rem',
    alignItems: 'flex-end',
  },
  formButtons: {
    gridColumn: '1 / -1',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '1.25rem',
  },
  cancelBtn: {
    background: 'none',
    border: '1px solid var(--border-light)',
    color: 'var(--text-secondary)',
    padding: '0.625rem 1.25rem',
    borderRadius: 'var(--radius-sm)',
    fontWeight: '600',
    cursor: 'pointer',
    ':hover': {
      color: '#fff',
      backgroundColor: 'rgba(255, 255, 255, 0.05)'
    }
  },
  submitBtn: {
    border: 'none',
  },
  formError: {
    color: 'var(--danger)',
    fontSize: '0.85rem',
    marginTop: '1rem',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  },
  cardCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#fff',
  },
  innerLoading: {
    padding: '2rem',
    textAlign: 'center',
    color: 'var(--text-secondary)',
  },
  emptyState: {
    padding: '3rem 2rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  goalsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  goalCard: {
    padding: '1.5rem',
  },
  goalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  goalCategoryBadge: {
    fontSize: '0.65rem',
    textTransform: 'uppercase',
    fontWeight: '700',
    padding: '0.15rem 0.5rem',
    backgroundColor: 'var(--primary-glow)',
    border: '1px solid var(--border-light)',
    color: 'var(--primary)',
    borderRadius: '4px',
    letterSpacing: '0.05em',
  },
  goalTitle: {
    fontSize: '1.25rem',
    fontWeight: '800',
    color: '#fff',
    marginTop: '0.5rem',
  },
  goalStatusBox: {
    display: 'flex',
  },
  statusTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '4px',
    fontWeight: '600',
  },
  goalDates: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '0.5rem',
  },
  progressSection: {
    margin: '1.5rem 0 1rem 0',
  },
  progressLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    marginBottom: '0.5rem',
  },
  progressBarBg: {
    width: '100%',
    height: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s ease-out',
  },
  goalSummaryMath: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.5rem',
    backgroundColor: 'rgba(255, 255, 255, 0.01)',
    padding: '0.75rem',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.02)',
  },
  badgeCabinet: {
    padding: '1.75rem',
  },
  badgeIntro: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid var(--border-light)',
    marginBottom: '1.5rem',
  },
  badgeGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  badgeCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    padding: '1rem 1.25rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid',
    transition: 'all 0.3s ease',
  },
  badgeEmoji: {
    fontSize: '2rem',
    width: '48px',
    height: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.3s ease',
  },
  badgeDesc: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    margin: '0.15rem 0 0.35rem 0',
    lineHeight: '1.35',
  },
  unlockedStatus: {
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
  }
};
