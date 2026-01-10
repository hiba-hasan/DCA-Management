import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CaseManager from './pages/CaseManager';
import CaseDetail from './pages/CaseDetail';
import DCAPortal from './pages/DCAPortal';
import Analytics from './pages/Analytics';
import DCANetwork from './pages/DCANetwork';
import LiveRecovery from './pages/LiveRecovery';
import Escalations from './pages/Escalations';

const Placeholder = ({ title }) => (
  <div style={{ padding: '24px', color: 'var(--text-secondary)' }}>
    <h1>{title}</h1>
    <p>This module is under development as part of the prototype.</p>
  </div>
);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userInfo) => {
    setUser(userInfo);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div style={{ padding: '24px', color: 'var(--text-primary)' }}>Loading...</div>;
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Routes>
      <Route path="/" element={<Layout user={user} onLogout={handleLogout} />}>
        <Route index element={<Dashboard />} />
        <Route path="cases" element={<CaseManager />} />
        <Route path="cases/:caseId" element={<CaseDetail />} />
        <Route path="dca-portal/:dcaId" element={<DCAPortal user={user} />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="dca-network" element={<DCANetwork />} />
        <Route path="live" element={<LiveRecovery />} />
        <Route path="escalations" element={<Escalations />} />
        <Route path="settings" element={<Placeholder title="System Settings" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
