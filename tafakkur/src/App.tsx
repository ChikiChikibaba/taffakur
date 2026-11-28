import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthView } from './components/AuthView';
import { ToastContainer } from './components/CommonUI';
import { DashboardShell } from './components/DashboardShell';
import { LandingPage } from './components/LandingPage';

const AppRouter: React.FC = () => {
  const { view, currentUser } = useApp();

  return (
    <>
      {view === 'landing' && <LandingPage />}
      {view === 'login' && <AuthView initialMode="login" />}
      {view === 'register' && <AuthView initialMode="register" />}
      {view === 'dashboard' && (currentUser ? <DashboardShell /> : <AuthView initialMode="login" />)}
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
