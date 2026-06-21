import React, { useEffect, useState } from 'react';
import { 
  TrendingDown, 
  Award, 
  Sparkles, 
  Footprints, 
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Pie } from 'react-chartjs-2';

// Register Chart.js structures
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard({ userPoints = 0 }) {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/emissions/summary');
      const data = await response.json();
      if (response.ok) {
        setStats(data);
      } else {
        setError(data.error || 'Failed to fetch dashboard data.');
      }
    } catch (err) {
      console.error('Error fetching dashboard summary:', err);
      setError('Connection failed. Make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, [userPoints]);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading your dashboard analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer} className="glass-card">
        <AlertTriangle size={48} color="var(--danger)" />
        <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginTop: '1rem' }}>Oops! Something went wrong</h3>
        <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem 0' }}>{error}</p>
        <button onClick={() => { setLoading(true); fetchSummary(); }} style={styles.retryBtn}>Retry Connection</button>
      </div>
    );
  }

  // Fallbacks if no logs logged yet
  const totalEmissions = stats?.totalEmissions || 0;
  const averageEmissions = stats?.averageEmissions || 0;
  const totalLogs = stats?.totalLogs || 0;
  const breakdown = stats?.breakdown || { transportation: 0, electricity: 0, food: 0, water: 0, waste: 0 };
  
  const dailyChartData = stats?.charts?.daily || { labels: [], data: [] };

  // Setup Pie Chart
  const pieData = {
    labels: ['Transportation', 'Electricity', 'Diet', 'Water', 'Waste Output'],
    datasets: [
      {
        data: [
          breakdown.transportation,
          breakdown.electricity,
          breakdown.food,
          breakdown.water,
          breakdown.waste
        ],
        backgroundColor: [
          '#3b82f6', // blue
          '#eab308', // yellow
          '#f43f5e', // red
          '#06b6d4', // cyan
          '#a855f7'  // purple
        ],
        borderColor: 'rgba(8, 13, 11, 0.8)',
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#f3f4f6',
          font: { family: 'Outfit', size: 12 }
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.label}: ${context.raw} kg CO2`
        }
      }
    }
  };

  // Setup Line Chart
  const lineData = {
    labels: dailyChartData.labels.length > 0 ? dailyChartData.labels : ['No logs yet'],
    datasets: [
      {
        label: 'Emissions (kg CO2)',
        data: dailyChartData.data.length > 0 ? dailyChartData.data : [0],
        fill: true,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#14b8a6',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#10b981',
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { color: 'rgba(16, 185, 129, 0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Outfit' } }
      },
      y: {
        grid: { color: 'rgba(16, 185, 129, 0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Outfit' } }
      }
    }
  };

  return (
    <div className="fade-in">
      {/* Top Welcome Panel */}
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>Welcome Back, Eco Hero! 👋</h2>
          <p style={styles.subtitle}>Here is your carbon footprint breakdown and reduction progress.</p>
        </div>
      </header>

      {/* Metrics Cards Grid */}
      <div className="grid-cols-4" style={{ marginBottom: '2.5rem' }}>
        <div className="glass-card" style={styles.statCard}>
          <div style={styles.statCardIconBox}><Footprints size={24} color="var(--primary)" /></div>
          <div>
            <div style={styles.statCardLabel}>Today's Footprint</div>
            <div style={styles.statCardValue}>
              {dailyChartData.data.length > 0 ? dailyChartData.data[dailyChartData.data.length - 1] : 0} 
              <span style={styles.statUnit}> kg CO2</span>
            </div>
            <div style={{ ...styles.statTrend, color: 'var(--primary)' }}>
              <TrendingDown size={14} style={{ marginRight: '0.25rem' }} /> Target is &lt; 4.0 kg
            </div>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={{ ...styles.statCardIconBox, backgroundColor: 'rgba(59, 130, 246, 0.1)' }}><TrendingDown size={24} color="#3b82f6" /></div>
          <div>
            <div style={styles.statCardLabel}>Daily Average</div>
            <div style={styles.statCardValue}>
              {averageEmissions} 
              <span style={styles.statUnit}> kg</span>
            </div>
            <span style={styles.statSub}>Across {totalLogs} log entries</span>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={{ ...styles.statCardIconBox, backgroundColor: 'rgba(234, 179, 8, 0.1)' }}><Lightbulb size={24} color="#eab308" /></div>
          <div>
            <div style={styles.statCardLabel}>Total Saved</div>
            <div style={styles.statCardValue}>
              {parseFloat(Math.max(0, (totalLogs * 19.0) - totalEmissions).toFixed(1))}
              <span style={styles.statUnit}> kg CO2</span>
            </div>
            <span style={styles.statSub}>Compared to average baseline</span>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={{ ...styles.statCardIconBox, backgroundColor: 'rgba(168, 85, 247, 0.1)' }}><Sparkles size={24} color="#a855f7" /></div>
          <div>
            <div style={styles.statCardLabel}>Current Rank</div>
            <div style={styles.statCardValue}>
              {userPoints > 1000 ? 'Expert' : userPoints > 400 ? 'Defender' : 'Novice'}
            </div>
            <span style={styles.statSub}>Score: {userPoints} pts</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Recommendations Grid */}
      <div style={styles.chartsGrid}>
        {/* Line Chart: Carbon trend */}
        <div className="glass-card" style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Footprint Trend (Last 7 Logs)</h3>
          <div style={styles.chartContainer}>
            {totalLogs === 0 ? (
              <div style={styles.emptyChart}>Log activities in the Calculator tab to see trends!</div>
            ) : (
              <Line data={lineData} options={lineOptions} />
            )}
          </div>
        </div>

        {/* Pie Chart: Categories share */}
        <div className="glass-card" style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Category Breakdown (kg CO2)</h3>
          <div style={styles.chartContainer}>
            {totalLogs === 0 ? (
              <div style={styles.emptyChart}>No carbon data to display breakdown.</div>
            ) : (
              <Pie data={pieData} options={pieOptions} />
            )}
          </div>
        </div>
      </div>

      {/* Recommendations Banner */}
      <div className="glass-card" style={styles.recBox}>
        <div style={styles.recHeader}>
          <Lightbulb size={20} color="var(--primary)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>Personalized Eco Recommendations</h3>
        </div>
        <div style={styles.recList}>
          {stats?.recommendations && stats.recommendations.map((rec, index) => (
            <div key={index} style={styles.recItem}>
              <div style={{
                ...styles.priorityBadge,
                backgroundColor: rec.priority === 'High' ? 'rgba(239, 68, 68, 0.15)' : rec.priority === 'Medium' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                color: rec.priority === 'High' ? 'var(--danger)' : rec.priority === 'Medium' ? 'var(--warning)' : 'var(--info)',
                borderColor: rec.priority === 'High' ? 'var(--danger)' : rec.priority === 'Medium' ? 'var(--warning)' : 'var(--info)'
              }}>
                {rec.priority}
              </div>
              <div style={styles.recText}>{rec.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const styles = {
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
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid rgba(16, 185, 129, 0.1)',
    borderTop: '4px solid var(--primary)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  errorContainer: {
    maxWidth: '500px',
    margin: '4rem auto',
    textAlign: 'center',
    padding: '2.5rem',
  },
  retryBtn: {
    background: 'var(--primary)',
    color: '#000',
    fontWeight: '600',
    border: 'none',
    borderRadius: '4px',
    padding: '0.5rem 1.25rem',
    cursor: 'pointer',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    padding: '1.25rem 1.5rem',
  },
  statCardIconBox: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statCardLabel: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
    fontWeight: '600',
  },
  statCardValue: {
    fontSize: '1.5rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2',
    margin: '0.25rem 0',
  },
  statUnit: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  statSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  statTrend: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.75rem',
    fontWeight: '600',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '3fr 2fr',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  chartBox: {
    padding: '1.5rem 1.75rem',
  },
  chartTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    marginBottom: '1.5rem',
    color: '#fff',
  },
  chartContainer: {
    height: '260px',
    position: 'relative',
  },
  emptyChart: {
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    border: '1px dashed rgba(16, 185, 129, 0.1)',
    borderRadius: '8px',
  },
  recBox: {
    padding: '1.75rem',
  },
  recHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.25rem',
    borderBottom: '1px solid var(--border-light)',
    paddingBottom: '0.75rem',
  },
  recList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  recItem: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    padding: '0.875rem 1.25rem',
    borderRadius: '8px',
    borderLeft: '3px solid var(--primary)',
  },
  priorityBadge: {
    padding: '0.15rem 0.5rem',
    fontSize: '0.7rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    borderRadius: '4px',
    border: '1px solid',
    width: 'fit-content',
    textAlign: 'center',
  },
  recText: {
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
  }
};

// Inject animation into head if style tag does not exist
try {
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleEl);
} catch (e) {
  // Ignored
}
