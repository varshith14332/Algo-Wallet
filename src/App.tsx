import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Send from './pages/Send';
import History from './pages/History';
import Settings from './pages/Settings';
import { useWalletStore } from './store/walletStore';

function App() {
  const { address } = useWalletStore();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-16 md:pb-0 transition-colors duration-300">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <Routes>
          <Route path="/" element={!address ? <Home /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={address ? <Dashboard /> : <Navigate to="/" />} />
          <Route path="/send" element={address ? <Send /> : <Navigate to="/" />} />
          <Route path="/history" element={address ? <History /> : <Navigate to="/" />} />
          <Route path="/settings" element={address ? <Settings /> : <Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
