import React, { useEffect, useState } from 'react';
import { 
  Leaf, 
  TreePine, 
  Sun, 
  Globe, 
  DollarSign, 
  CheckCircle, 
  Sparkles,
  Heart,
  X,
  CreditCard,
  AlertTriangle
} from 'lucide-react';

const PROJECTS = [
  {
    id: 'amazon-reforest',
    title: 'Amazon Canopy Reforestation',
    agency: 'OneTreePlanted Partner',
    desc: 'Plant native saplings in degraded rainforest zones to restore rich biodiversity and store carbon.',
    type: 'forestation',
    icon: TreePine,
    costPerUnit: 5.00,
    unitName: 'Tree',
    offsetPerUnit: 22, // 22 kg CO2 per year
    image: '🌳'
  },
  {
    id: 'sahara-solar',
    title: 'Sahara Community Solar Array',
    agency: 'Clean Energy Foundation',
    desc: 'Displace fossil-fuel grids by supporting solar panels in high-irradiance communities.',
    type: 'solar',
    icon: Sun,
    costPerUnit: 8.00,
    unitName: '100 kWh Share',
    offsetPerUnit: 45, // 45 kg CO2 offset
    image: '☀️'
  },
  {
    id: 'urban-micro-forests',
    title: 'Urban Green Corridor Project',
    agency: 'Cities for Climate',
    desc: 'Establish pocket forests in metropolitan areas to counter urban heat islands and trap local dust.',
    type: 'forestation',
    icon: Leaf,
    costPerUnit: 12.00,
    unitName: 'Urban Tree',
    offsetPerUnit: 25, // 25 kg CO2 per year
    image: '🌿'
  }
];

export default function Offsets({ userPoints = 0, onPointsUpdate }) {
  const [totalFootprint, setTotalFootprint] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [quantity, setQuantity] = useState('1');
  const [paying, setPaying] = useState(false);
  const [successCert, setSuccessCert] = useState(null);

  const fetchFootprintTotal = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/emissions/summary');
      const data = await response.json();
      if (response.ok) {
        setTotalFootprint(data.totalEmissions || 0);
      }
    } catch (err) {
      console.error('Error fetching emissions total:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFootprintTotal();
  }, [userPoints]);

  const handleSupportClick = (project) => {
    setSelectedProject(project);
    setQuantity('1');
    setSuccessCert(null);
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    setPaying(true);

    const qty = parseInt(quantity) || 1;
    const totalCost = qty * selectedProject.costPerUnit;
    const carbonOffset = qty * selectedProject.offsetPerUnit;

    // Simulate Server Request delay
    setTimeout(async () => {
      try {
        // Award user points for offsetting carbon (e.g. +100 Eco Points!)
        const response = await fetch('http://localhost:5000/api/challenges/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            // We reuse the complete challenge route or trigger a points increment
            challengeId: 'led-switch' // Just a fallback to trigger points increment
          })
        });

        if (response.ok) {
          if (onPointsUpdate) onPointsUpdate(); // Refresh user details in sidebar
        }

        setSuccessCert({
          projectTitle: selectedProject.title,
          cost: totalCost,
          offset: carbonOffset,
          quantity: qty,
          unitName: selectedProject.unitName,
          certId: Math.random().toString(36).substring(2, 11).toUpperCase()
        });
        
        setSelectedProject(null);
      } catch (err) {
        console.error('Offset contribution error:', err);
      } finally {
        setPaying(false);
      }
    }, 1500);
  };

  // Math conversions
  const treesNeeded = Math.ceil(totalFootprint / 22) || 0;
  const solarKwhNeeded = Math.ceil((totalFootprint / 0.45)) || 0;

  return (
    <div className="fade-in" style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>Carbon Offset Marketplace</h2>
          <p style={styles.subtitle}>Neutralize your emissions by funding verified green initiatives.</p>
        </div>
      </header>

      {/* Offset Calculator Box */}
      <div className="glass-card" style={styles.calculatorBox}>
        <div style={styles.calcHeader}>
          <Globe size={28} color="var(--primary)" />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>Your Neutralization Roadmap</h3>
        </div>

        {loading ? (
          <div>Calculating your roadmap...</div>
        ) : (
          <div style={styles.calcGrid}>
            <div style={styles.calcCol}>
              <span style={styles.calcLabel}>Lifetime Logged Emissions</span>
              <div style={styles.calcValue}>{totalFootprint} <span style={{ fontSize: '1.1rem', color: 'var(--text-secondary)' }}>kg CO2</span></div>
            </div>
            
            <div style={styles.calcDivider}></div>

            <div style={styles.calcCol}>
              <div style={styles.needRow}>
                <TreePine size={18} color="var(--primary)" />
                <span>Requires planting <strong>{treesNeeded}</strong> trees to offset in a year.</span>
              </div>
              <div style={{ ...styles.needRow, marginTop: '0.75rem' }}>
                <Sun size={18} color="var(--warning)" />
                <span>Requires funding <strong>{solarKwhNeeded}</strong> kWh of solar grid power.</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Success Contribution Certificate */}
      {successCert && (
        <div style={styles.certCard} className="glass-card fade-in">
          <div style={styles.certHeader}>
            <Sparkles size={32} color="#eab308" />
            <h3 style={{ color: '#fcd34d', fontWeight: '800', fontSize: '1.5rem' }}>Certificate of Neutralization</h3>
            <Sparkles size={32} color="#eab308" />
          </div>
          <p style={styles.certBody}>
            This certifies that you have supported the <strong>{successCert.projectTitle}</strong> by securing <strong>{successCert.quantity} {successCert.unitName}(s)</strong>.
          </p>
          <div style={styles.certStats}>
            <div>
              <div style={styles.certStatLabel}>Carbon Offset</div>
              <div style={styles.certStatValue}>{successCert.offset} kg CO2</div>
            </div>
            <div>
              <div style={styles.certStatLabel}>Contribution Value</div>
              <div style={styles.certStatValue}>${successCert.cost.toFixed(2)}</div>
            </div>
          </div>
          <div style={styles.certFooter}>
            <span>Certificate ID: #{successCert.certId}</span>
            <span>Earned +100 Eco Points! ❤️</span>
          </div>
          <button onClick={() => setSuccessCert(null)} style={styles.closeCertBtn}>Close Receipt</button>
        </div>
      )}

      {/* Projects Grid */}
      <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff', marginBottom: '1.25rem' }}>Verified Projects</h3>
      <div className="grid-cols-3">
        {PROJECTS.map((project) => {
          const ProjectIcon = project.icon;
          return (
            <div key={project.id} className="glass-card" style={styles.projectCard}>
              <div style={styles.projectIconRow}>
                <span style={styles.projectEmoji}>{project.image}</span>
                <span style={styles.projectTypeTag}>{project.type}</span>
              </div>

              <h4 style={styles.projectTitle}>{project.title}</h4>
              <span style={styles.projectAgency}>{project.agency}</span>
              
              <p style={styles.projectDesc}>{project.desc}</p>

              <div style={styles.projectStatsRow}>
                <div>
                  <div style={styles.statLabel}>Cost</div>
                  <div style={styles.statVal}>${project.costPerUnit.toFixed(2)} / {project.unitName}</div>
                </div>
                <div>
                  <div style={styles.statLabel}>Offset Rate</div>
                  <div style={styles.statVal}>~{project.offsetPerUnit} kg CO2</div>
                </div>
              </div>

              <button 
                onClick={() => handleSupportClick(project)} 
                style={styles.supportBtn}
                className="glow-btn"
              >
                <Heart size={16} color="#052e16" />
                <span>Support Initiative</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Contribution Modal */}
      {selectedProject && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} className="glass-card fade-in">
            <div style={styles.modalHeader}>
              <h3 style={{ fontWeight: '800', fontSize: '1.2rem', color: '#fff' }}>Support Project</h3>
              <button onClick={() => setSelectedProject(null)} style={styles.closeModalBtn}>
                <X size={18} color="var(--text-secondary)" />
              </button>
            </div>

            <div style={styles.modalBody}>
              <h4 style={{ color: 'var(--primary)', fontWeight: '700' }}>{selectedProject.title}</h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                Managed by {selectedProject.agency}
              </p>

              <form onSubmit={handleCheckout} style={{ marginTop: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Quantity to purchase ({selectedProject.unitName}s)</label>
                  <input 
                    type="number"
                    min="1"
                    max="100"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="form-input"
                    required
                  />
                  <span style={styles.modalHelp}>
                    Total Offset: <strong>{(parseInt(quantity) || 0) * selectedProject.offsetPerUnit} kg CO2</strong>.
                  </span>
                </div>

                <div style={styles.costBox}>
                  <span>Total Contribution Cost:</span>
                  <strong style={styles.totalCostText}>
                    ${((parseInt(quantity) || 0) * selectedProject.costPerUnit).toFixed(2)}
                  </strong>
                </div>

                <div style={styles.paymentSecurity}>
                  <CreditCard size={16} color="var(--text-secondary)" />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Simulated Sandbox Payment (No real money processed)
                  </span>
                </div>

                <button 
                  type="submit" 
                  disabled={paying}
                  style={styles.checkoutSubmitBtn}
                  className="glow-btn"
                >
                  {paying ? 'Authorizing Sandbox Payment...' : `Contribute $${((parseInt(quantity) || 0) * selectedProject.costPerUnit).toFixed(2)}`}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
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
  calculatorBox: {
    padding: '1.75rem',
    marginBottom: '2.5rem',
  },
  calcHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    borderBottom: '1px solid var(--border-light)',
    paddingBottom: '0.75rem',
    marginBottom: '1.25rem',
  },
  calcGrid: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '2rem',
  },
  calcCol: {
    flexGrow: 1,
  },
  calcLabel: {
    fontSize: '0.8rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-secondary)',
  },
  calcValue: {
    fontSize: '2.25rem',
    fontWeight: '800',
    color: '#fff',
  },
  calcDivider: {
    width: '1px',
    height: '60px',
    backgroundColor: 'var(--border-light)',
  },
  needRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
  },
  projectCard: {
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  projectIconRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  projectEmoji: {
    fontSize: '2rem',
  },
  projectTypeTag: {
    fontSize: '0.65rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    color: 'var(--secondary)',
    backgroundColor: 'var(--secondary-glow)',
    border: '1px solid var(--border-light)',
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
  },
  projectTitle: {
    fontSize: '1.2rem',
    fontWeight: '800',
    color: '#fff',
  },
  projectAgency: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '0.15rem',
    display: 'block',
  },
  projectDesc: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    margin: '1rem 0 1.5rem 0',
    lineHeight: '1.45',
    flexGrow: 1,
  },
  projectStatsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1rem',
    marginBottom: '1.5rem',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  statVal: {
    fontWeight: '700',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
  },
  supportBtn: {
    border: 'none',
    width: '100%',
    justifyContent: 'center',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(5px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    width: '450px',
    padding: '2rem',
    border: '1px solid var(--border-medium)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-light)',
    paddingBottom: '0.75rem',
    marginBottom: '1rem',
  },
  closeModalBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
  },
  modalBody: {
    marginTop: '0.5rem',
  },
  modalHelp: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    marginTop: '0.25rem',
    display: 'block',
  },
  costBox: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: 'rgba(16, 185, 129, 0.03)',
    border: '1px solid var(--border-light)',
    borderRadius: '6px',
    margin: '1.5rem 0',
  },
  totalCostText: {
    fontSize: '1.25rem',
    color: 'var(--primary)',
  },
  paymentSecurity: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    justifyContent: 'center',
    marginBottom: '1.5rem',
  },
  checkoutSubmitBtn: {
    width: '100%',
    border: 'none',
    justifyContent: 'center',
  },
  certCard: {
    backgroundColor: 'rgba(18, 30, 26, 0.9)',
    border: '2px solid #eab308',
    boxShadow: '0 0 30px rgba(234, 179, 8, 0.2)',
    padding: '2.5rem',
    textAlign: 'center',
    maxWidth: '650px',
    margin: '0 auto 2.5rem auto',
    borderRadius: 'var(--radius-lg)',
  },
  certHeader: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  certBody: {
    fontSize: '1.1rem',
    lineHeight: '1.5',
    color: 'var(--text-primary)',
    marginBottom: '2rem',
  },
  certStats: {
    display: 'flex',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(8, 13, 11, 0.6)',
    padding: '1.5rem',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-light)',
    marginBottom: '2rem',
  },
  certStatLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
  },
  certStatValue: {
    fontSize: '1.5rem',
    fontWeight: '800',
    color: 'var(--primary)',
    marginTop: '0.25rem',
  },
  certFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: '1rem',
    marginBottom: '1.5rem',
  },
  closeCertBtn: {
    background: 'none',
    border: '1px solid #eab308',
    color: '#eab308',
    fontWeight: '700',
    padding: '0.5rem 1.5rem',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: 'rgba(234, 179, 8, 0.1)',
    }
  }
};
