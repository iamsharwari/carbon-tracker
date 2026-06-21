import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ChatWidget from './components/ChatWidget';
import Dashboard from './pages/Dashboard';
import Calculator from './pages/Calculator';
import Goals from './pages/Goals';
import Challenges from './pages/Challenges';
import Offsets from './pages/Offsets';

export default function App() {
  const [user, setUser] = useState({ points: 0, badges: [] });

  const fetchUserStats = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/user');
      const data = await response.json();
      if (response.ok) {
        setUser({
          points: data.points || 0,
          badges: data.badges || []
        });
      }
    } catch (err) {
      console.error('Error fetching user stats on App load:', err);
    }
  };

  useEffect(() => {
    fetchUserStats();
  }, []);

  return (
    <Router>
      <div className="app-container">
        {/* Sidebar Nav */}
        <Navbar points={user.points} badgeCount={user.badges?.length || 0} />
        
        {/* Main Panel Content */}
        <main className="main-content">
          <Routes>
            <Route 
              path="/" 
              element={<Dashboard userPoints={user.points} />} 
            />
            <Route 
              path="/calculator" 
              element={<Calculator onLogComplete={fetchUserStats} />} 
            />
            <Route 
              path="/goals" 
              element={<Goals userBadges={user.badges} onGoalCreated={fetchUserStats} />} 
            />
            <Route 
              path="/challenges" 
              element={
                <Challenges 
                  userPoints={user.points} 
                  onPointsUpdate={fetchUserStats} 
                />
              } 
            />
            <Route 
              path="/offsets" 
              element={
                <Offsets 
                  userPoints={user.points} 
                  onPointsUpdate={fetchUserStats} 
                />
              } 
            />
          </Routes>
        </main>

        {/* Floating AI chat widget */}
        <ChatWidget />
      </div>
    </Router>
  );
}
