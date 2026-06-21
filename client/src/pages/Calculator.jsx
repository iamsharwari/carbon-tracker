import React, { useState } from 'react';
import { 
  Car, 
  Lightbulb, 
  Utensils, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle,
  Award,
  Sparkles,
  Calendar
} from 'lucide-react';

const STEPS = [
  { title: 'Transportation', icon: Car, desc: 'Daily travel habits' },
  { title: 'Electricity', icon: Lightbulb, desc: 'Household energy use' },
  { title: 'Food Habits', icon: Utensils, desc: 'Dietary emissions' },
  { title: 'Water & Waste', icon: Trash2, desc: 'Water and landfill output' }
];

export default function Calculator({ onLogComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Form values
  const [car, setCar] = useState('0');
  const [bike, setBike] = useState('0');
  const [bus, setBus] = useState('0');
  const [train, setTrain] = useState('0');
  const [flights, setFlights] = useState('0');
  
  const [electricity, setElectricity] = useState('0');
  const [food, setFood] = useState('average');
  
  const [water, setWater] = useState('0');
  const [waste, setWaste] = useState('0');
  const [recycled, setRecycled] = useState(false);

  // Result state
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const nextStep = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setResult(null);

    const payload = {
      date,
      transportation: {
        car: parseFloat(car) || 0,
        bike: parseFloat(bike) || 0,
        bus: parseFloat(bus) || 0,
        train: parseFloat(train) || 0,
        flights: parseFloat(flights) || 0
      },
      electricity: parseFloat(electricity) || 0,
      food,
      water: parseFloat(water) || 0,
      waste: parseFloat(waste) || 0,
      recycled
    };

    try {
      const response = await fetch('http://localhost:5000/api/emissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (response.ok) {
        setResult(data);
        if (onLogComplete) onLogComplete(); // Notify navbar/dashboard to update stats
      } else {
        setError(data.error || 'Failed to submit emissions log.');
      }
    } catch (err) {
      console.error('Calculation submit error:', err);
      setError('Connection failed. Make sure server is running on port 5000.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setCurrentStep(0);
    setCar('0');
    setBike('0');
    setBus('0');
    setTrain('0');
    setFlights('0');
    setElectricity('0');
    setFood('average');
    setWater('0');
    setWaste('0');
    setRecycled(false);
    setResult(null);
  };

  return (
    <div className="fade-in" style={styles.container}>
      <header style={styles.header}>
        <h2 style={styles.title}>Footprint Calculator</h2>
        <p style={styles.subtitle}>Log your daily activities to calculate your carbon impact.</p>
      </header>

      {/* Date Selector */}
      {!result && (
        <div style={styles.dateSelector} className="glass-card">
          <Calendar size={18} color="var(--primary)" />
          <label style={{ fontWeight: '500', marginRight: '1rem' }}>Log date:</label>
          <input 
            type="date" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
            style={styles.dateInput}
            max={new Date().toISOString().split('T')[0]}
          />
        </div>
      )}

      {/* Main stepper and form */}
      {!result ? (
        <div style={styles.calculatorBox} className="glass-card">
          {/* Stepper Header */}
          <div style={styles.stepperHeader}>
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = currentStep === idx;
              const isCompleted = currentStep > idx;
              return (
                <React.Fragment key={step.title}>
                  <div style={styles.stepIndicator}>
                    <div style={{
                      ...styles.stepIconBox,
                      backgroundColor: isActive ? 'var(--primary-glow)' : isCompleted ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                      borderColor: isActive ? 'var(--primary)' : isCompleted ? 'var(--primary)' : 'var(--border-light)',
                      color: isActive || isCompleted ? 'var(--primary)' : 'var(--text-muted)'
                    }}>
                      <Icon size={20} />
                    </div>
                    <div style={styles.stepText}>
                      <span style={{ 
                        ...styles.stepTitle, 
                        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)'
                      }}>{step.title}</span>
                      <span style={styles.stepDesc}>{step.desc}</span>
                    </div>
                  </div>
                  {idx < STEPS.length - 1 && <div style={styles.stepConnector}></div>}
                </React.Fragment>
              );
            })}
          </div>

          <hr style={styles.divider} />

          {/* Form Content */}
          <form onSubmit={handleSubmit} style={styles.form}>
            {currentStep === 0 && (
              <div className="fade-in">
                <h3 style={styles.stepHeading}>Transportation (Distance in km)</h3>
                <div style={styles.formGrid}>
                  <div className="form-group">
                    <label className="form-label">🚗 Personal Car (Gasoline)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={car} 
                      onChange={(e) => setCar(e.target.value)} 
                      className="form-input" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">🚲 Bicycle / Walking</label>
                    <input 
                      type="number" 
                      min="0"
                      value={bike} 
                      onChange={(e) => setBike(e.target.value)} 
                      className="form-input" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">🚌 Public Bus</label>
                    <input 
                      type="number" 
                      min="0"
                      value={bus} 
                      onChange={(e) => setBus(e.target.value)} 
                      className="form-input" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">🚆 Passenger Train / Metro</label>
                    <input 
                      type="number" 
                      min="0"
                      value={train} 
                      onChange={(e) => setTrain(e.target.value)} 
                      className="form-input" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">✈️ Flights (e.g. vacation travel share)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={flights} 
                      onChange={(e) => setFlights(e.target.value)} 
                      className="form-input" 
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="fade-in">
                <h3 style={styles.stepHeading}>Electricity Usage</h3>
                <p style={styles.stepSubText}>Provide your daily home electricity consumption.</p>
                <div className="form-group" style={{ maxWidth: '400px', margin: '2rem 0' }}>
                  <label className="form-label">⚡ Electricity Consumption (kWh / Day)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    min="0"
                    value={electricity} 
                    onChange={(e) => setElectricity(e.target.value)} 
                    className="form-input" 
                  />
                  <span style={styles.inputHelp}>Typical household uses around 8-15 kWh per day.</span>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="fade-in">
                <h3 style={styles.stepHeading}>Dietary Preferences</h3>
                <p style={styles.stepSubText}>Food production causes significant emissions. Select your diet profile for today.</p>
                
                <div style={styles.dietGrid}>
                  {[
                    { id: 'vegan', label: 'Vegan 🌱', desc: 'Strictly plant-based food. Lowest emission profile (~1.5 kg CO2/day).' },
                    { id: 'vegetarian', label: 'Vegetarian 🥚', desc: 'No meat, but includes dairy/eggs (~2.0 kg CO2/day).' },
                    { id: 'average', label: 'Balanced / Average 🍗', desc: 'Moderate meat, poultry, and fish (~2.5 kg CO2/day).' },
                    { id: 'meat-heavy', label: 'Meat-Heavy 🥩', desc: 'Frequent beef, pork, or lamb consumption (~3.3 kg CO2/day).' }
                  ].map(item => (
                    <div 
                      key={item.id}
                      onClick={() => setFood(item.id)}
                      style={{
                        ...styles.dietCard,
                        borderColor: food === item.id ? 'var(--primary)' : 'var(--border-light)',
                        backgroundColor: food === item.id ? 'var(--primary-glow)' : 'rgba(13, 21, 18, 0.2)'
                      }}
                    >
                      <div style={{ fontWeight: '700', fontSize: '1.1rem', color: food === item.id ? 'var(--primary)' : 'var(--text-primary)' }}>{item.label}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>{item.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="fade-in">
                <h3 style={styles.stepHeading}>Water and Waste Production</h3>
                <div style={styles.formGrid}>
                  <div className="form-group">
                    <label className="form-label">💧 Water Consumption (Liters / Day)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={water} 
                      onChange={(e) => setWater(e.target.value)} 
                      className="form-input" 
                    />
                    <span style={styles.inputHelp}>Average direct usage (showering, laundry, taps): 100-150 Liters.</span>
                  </div>

                  <div className="form-group">
                    <label className="form-label">🗑️ Garbage / Waste Produced (kg / Day)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={waste} 
                      onChange={(e) => setWaste(e.target.value)} 
                      className="form-input" 
                    />
                  </div>
                </div>

                <div style={styles.checkboxGroup}>
                  <input 
                    type="checkbox" 
                    id="recycled" 
                    checked={recycled} 
                    onChange={(e) => setRecycled(e.target.checked)} 
                    style={styles.checkbox}
                  />
                  <label htmlFor="recycled" style={styles.checkboxLabel}>
                    ♻️ I composted food scraps and recycled plastic, glass, and paper today (cuts waste emissions by 50%).
                  </label>
                </div>
              </div>
            )}

            {error && <div style={styles.errorAlert}>{error}</div>}

            {/* Stepper Footer Navigation */}
            <div style={styles.stepperFooter}>
              <button 
                type="button" 
                onClick={prevStep} 
                disabled={currentStep === 0}
                style={{
                  ...styles.navBtn,
                  opacity: currentStep === 0 ? 0.4 : 1,
                  cursor: currentStep === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                <ChevronLeft size={18} /> Back
              </button>

              {currentStep < STEPS.length - 1 ? (
                <button 
                  type="button" 
                  onClick={nextStep} 
                  style={styles.navBtn}
                >
                  Continue <ChevronRight size={18} />
                </button>
              ) : (
                <button 
                  type="submit" 
                  disabled={submitting}
                  style={styles.submitBtn}
                  className="glow-btn"
                >
                  {submitting ? 'Calculating...' : 'Submit Carbon Footprint'}
                </button>
              )}
            </div>
          </form>
        </div>
      ) : (
        /* Results View */
        <div style={styles.resultBox} className="glass-card">
          <div style={styles.resultHeader}>
            <CheckCircle size={48} color="var(--primary)" />
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', marginTop: '1rem' }}>Footprint Calculated!</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Your emissions log for {date} has been saved.</p>
          </div>

          <div style={styles.scoreDisplay}>
            <span style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>Daily Footprint</span>
            <div style={styles.emissionNumber}>
              {result.log?.totalEmissions} <span style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>kg CO2</span>
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Global target: under 4.0 kg per day</span>
          </div>

          {/* Badge unlock celebration! */}
          {result.badgeAward && (
            <div style={styles.badgeCelebration}>
              <div style={styles.badgeSparkles}>
                <Sparkles size={24} color="#eab308" />
                <h4 style={{ fontWeight: '700', color: '#fcd34d' }}>Achievement Unlocked!</h4>
                <Sparkles size={24} color="#eab308" />
              </div>
              <p style={{ fontSize: '0.85rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                You earned <strong>+{result.badgeAward.pointsEarned} Eco Points</strong>!
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                {result.badgeAward.newBadges.map(badge => (
                  <div key={badge} className="badge-item unlocked" style={{ width: '90px', height: '90px' }}>
                    <Award size={28} />
                    <span className="badge-title">{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={styles.breakdownList}>
            <h4 style={{ fontWeight: '600', marginBottom: '1rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>Emissions Breakdown:</h4>
            {result.log?.breakdown && Object.entries(result.log.breakdown).map(([category, value]) => {
              const colors = {
                transportation: 'var(--color-transport)',
                electricity: 'var(--color-electricity)',
                food: 'var(--color-food)',
                water: 'var(--color-water)',
                waste: 'var(--color-waste)'
              };
              return (
                <div key={category} style={styles.breakdownRow}>
                  <span style={{ textTransform: 'capitalize', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: colors[category] }}></span>
                    {category}
                  </span>
                  <span style={{ fontWeight: '700' }}>{value} kg CO2</span>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2.5rem' }}>
            <button onClick={resetForm} style={styles.resetBtn}>Log Another Day</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
  },
  header: {
    marginBottom: '2rem',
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
  dateSelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.25rem',
    marginBottom: '1.5rem',
    width: 'fit-content',
  },
  dateInput: {
    background: 'rgba(8, 13, 11, 0.6)',
    border: '1px solid var(--border-light)',
    color: '#fff',
    borderRadius: '4px',
    padding: '0.35rem 0.5rem',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-family)',
    outline: 'none',
  },
  calculatorBox: {
    padding: '2.5rem',
  },
  stepperHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '2rem',
  },
  stepIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexGrow: 1,
  },
  stepIconBox: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    border: '2px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  stepText: {
    display: 'flex',
    flexDirection: 'column',
  },
  stepTitle: {
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  stepDesc: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
  },
  stepConnector: {
    height: '2px',
    backgroundColor: 'var(--border-light)',
    flexGrow: 1,
    margin: '0 1rem',
  },
  divider: {
    border: 'none',
    borderTop: '1px solid var(--border-light)',
    margin: '0 0 2rem 0',
  },
  form: {
    minHeight: '260px',
  },
  stepHeading: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#fff',
    marginBottom: '1.5rem',
  },
  stepSubText: {
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    marginTop: '-1rem',
    marginBottom: '2rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1.5rem',
  },
  inputHelp: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    marginTop: '0.25rem',
  },
  dietGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1rem',
  },
  dietCard: {
    border: '1px solid',
    borderRadius: 'var(--radius-md)',
    padding: '1.25rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    ':hover': {
      transform: 'translateY(-2px)'
    }
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    marginTop: '2rem',
    padding: '1rem',
    backgroundColor: 'rgba(16, 185, 129, 0.03)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border-light)',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    marginTop: '2px',
    cursor: 'pointer',
    accentColor: 'var(--primary)',
  },
  checkboxLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
    cursor: 'pointer',
  },
  stepperFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '3rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid var(--border-light)',
  },
  navBtn: {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid var(--border-light)',
    color: 'var(--text-primary)',
    padding: '0.6rem 1.25rem',
    borderRadius: 'var(--radius-sm)',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s',
    ':hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    }
  },
  submitBtn: {
    border: 'none',
  },
  errorAlert: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid var(--danger)',
    color: 'var(--danger)',
    padding: '1rem',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9rem',
    marginTop: '1.5rem',
  },
  resultBox: {
    padding: '3rem',
    maxWidth: '600px',
    margin: '0 auto',
    textAlign: 'center',
  },
  resultHeader: {
    marginBottom: '2rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  scoreDisplay: {
    backgroundColor: 'rgba(13, 21, 18, 0.6)',
    border: '1px solid var(--border-medium)',
    borderRadius: 'var(--radius-lg)',
    padding: '2rem',
    marginBottom: '2rem',
    boxShadow: 'inset 0 0 20px rgba(16, 185, 129, 0.05)',
  },
  emissionNumber: {
    fontSize: '3.5rem',
    fontWeight: '800',
    color: 'var(--primary)',
    textShadow: '0 0 15px rgba(16, 185, 129, 0.3)',
    margin: '0.5rem 0',
  },
  badgeCelebration: {
    backgroundColor: 'rgba(234, 179, 8, 0.05)',
    border: '1px solid rgba(234, 179, 8, 0.3)',
    borderRadius: 'var(--radius-md)',
    padding: '1.5rem',
    marginBottom: '2rem',
  },
  badgeSparkles: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '0.5rem',
  },
  breakdownList: {
    textAlign: 'left',
    backgroundColor: 'rgba(8, 13, 11, 0.4)',
    borderRadius: 'var(--radius-md)',
    padding: '1.5rem',
    border: '1px solid var(--border-light)',
  },
  breakdownRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.625rem 0',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    fontSize: '0.9rem',
    ':last-child': {
      borderBottom: 'none'
    }
  },
  resetBtn: {
    background: 'none',
    border: '1px solid var(--border-medium)',
    color: 'var(--text-secondary)',
    padding: '0.75rem 1.75rem',
    borderRadius: 'var(--radius-sm)',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    ':hover': {
      color: '#fff',
      borderColor: 'var(--primary)'
    }
  }
};
