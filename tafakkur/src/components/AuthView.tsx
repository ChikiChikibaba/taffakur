import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_USERS } from '../data/mockData';
import { UserRole } from '../types';
import { BrandLogo, LanguageSwitcher, ThemeToggle } from './CommonUI';

type AuthSubView = 'login' | 'forgot' | 'register';

export const AuthView: React.FC<{ initialMode?: 'login' | 'register' }> = ({
  initialMode = 'login',
}) => {
  const {
    t,
    setView,
    preselectedRole,
    setPreselectedRole,
    login,
    registerDemo,
    classes,
    pushToast,
  } = useApp();

  const [mode, setMode] = useState<AuthSubView>(initialMode);
  const [role, setRole] = useState<UserRole>(preselectedRole);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [forgotId, setForgotId] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [regClassId, setRegClassId] = useState(classes[0]?.id || 'c-10a');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setRole(preselectedRole);
  }, [preselectedRole]);

  const fillDemoForRole = (targetRole: UserRole) => {
    setRole(targetRole);
    setPreselectedRole(targetRole);
    const demo = DEMO_USERS.find((u) => u.role === targetRole);
    if (demo) {
      setUsername(demo.username);
      setPassword(demo.password);
      setErrorMsg('');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password) {
      setErrorMsg(t.auth.validationEmpty);
      return;
    }
    if (password.length < 4) {
      setErrorMsg(t.auth.validationShortPass);
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = login(username, password, rememberMe);
      setLoading(false);
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      }
    }, 350);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotId.trim()) {
      setErrorMsg(t.auth.validationEmpty);
      return;
    }
    setErrorMsg('');
    setForgotSent(true);
    pushToast('info', t.auth.resetSentTitle, t.auth.resetSentMsg);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!regName.trim() || !regUsername.trim() || regPassword.length < 4) {
      setErrorMsg(t.auth.validationShortPass);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      registerDemo(regName.trim(), regUsername.trim(), regPassword, regRole, regClassId);
    }, 350);
  };

  const roles: UserRole[] = ['student', 'teacher', 'parent', 'admin'];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F7] dark:bg-[#101010] text-[#202020] dark:text-[#F2F2F2]">
      <header className="border-b border-[#EAEAEA] dark:border-[#242424] bg-white dark:bg-[#141414]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo onClick={() => setView('landing')} />
            <button
              type="button"
              onClick={() => setView('landing')}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.common.backToHome}</span>
            </button>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md space-y-5">
          {/* Demo Notice */}
          <div className="p-3.5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex items-start gap-3">
            <Info className="w-4 h-4 text-[#E50914] mt-0.5 shrink-0" />
            <p className="text-xs text-[#555555] dark:text-[#B5B5B5] leading-relaxed">
              {t.auth.demoNotice}
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
            {mode === 'login' && (
              <>
                <div className="mb-6">
                  <h1 className="font-display text-2xl font-bold text-[#101010] dark:text-white">
                    {t.auth.loginTitle}
                  </h1>
                  <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
                    {t.auth.loginSubtitle}
                  </p>
                </div>

                {/* Role Switcher */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#121212] mb-4">
                  {roles.map((r) => {
                    const active = role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => fillDemoForRole(r)}
                        className={`py-2 px-2 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap truncate ${
                          active
                            ? 'bg-[#101010] text-white dark:bg-[#E50914]'
                            : 'text-[#666666] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white'
                        }`}
                      >
                        {t.auth.roles[r]}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => fillDemoForRole(role)}
                  className="w-full mb-5 py-2 px-3 rounded-md border border-dashed border-[#D4D4D4] dark:border-[#3A3A3A] text-xs font-medium text-[#202020] dark:text-[#E5E5E5] hover:border-[#E50914] hover:text-[#E50914] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>
                    {t.auth.quickFill} ({t.auth.roles[role]})
                  </span>
                </button>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-4 p-3 rounded-md bg-[#E50914]/10 border border-[#E50914]/30 text-xs font-medium text-[#E50914]"
                  >
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#202020] dark:text-[#E5E5E5] mb-1.5">
                      {t.auth.usernameLabel}
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={t.auth.usernamePlaceholder}
                      autoComplete="username"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202020] dark:text-[#E5E5E5] mb-1.5">
                      {t.auth.passwordLabel}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={t.auth.passwordPlaceholder}
                        autoComplete="current-password"
                        className="w-full pl-3.5 pr-10 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? t.auth.hidePassword : t.auth.showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#777777] hover:text-[#101010] dark:hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label className="inline-flex items-center gap-2 text-[#555555] dark:text-[#B5B5B5] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="accent-[#E50914] w-3.5 h-3.5 rounded"
                      />
                      <span>{t.auth.rememberMe}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setForgotSent(false);
                        setMode('forgot');
                      }}
                      className="font-medium text-[#E50914] hover:underline cursor-pointer"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] disabled:opacity-70 text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t.auth.signingIn}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>{t.auth.signInButton}</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[#EAEAEA] dark:border-[#2A2A2A] flex items-center justify-between text-xs">
                  <span className="text-[#777777] dark:text-[#A3A3A3]">{t.auth.noAccount}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setMode('register');
                    }}
                    className="font-semibold text-[#101010] dark:text-white hover:text-[#E50914] cursor-pointer"
                  >
                    {t.auth.goToRegister}
                  </button>
                </div>
              </>
            )}

            {mode === 'forgot' && (
              <div className="space-y-4">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#101010] dark:text-white">
                    {t.auth.forgotTitle}
                  </h1>
                  <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
                    {t.auth.forgotSubtitle}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-md bg-[#E50914]/10 text-xs font-medium text-[#E50914]">
                    {errorMsg}
                  </div>
                )}

                {forgotSent && (
                  <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {t.auth.resetSentMsg}
                  </div>
                )}

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      {t.auth.usernameLabel}
                    </label>
                    <input
                      type="text"
                      value={forgotId}
                      onChange={(e) => setForgotId(e.target.value)}
                      placeholder="student25 / name@tafakkur.uz"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] focus:outline-none focus:border-[#E50914]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
                  >
                    {t.auth.sendResetLink}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setMode('login');
                  }}
                  className="text-xs font-semibold text-[#555555] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white cursor-pointer"
                >
                  ← {t.auth.goToLogin}
                </button>
              </div>
            )}

            {mode === 'register' && (
              <div className="space-y-4">
                <div>
                  <h1 className="font-display text-xl font-bold text-[#101010] dark:text-white">
                    {t.auth.registerTitle}
                  </h1>
                  <p className="mt-1 text-sm text-[#777777] dark:text-[#A3A3A3]">
                    {t.auth.registerSubtitle}
                  </p>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-md bg-[#E50914]/10 text-xs font-medium text-[#E50914]">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.auth.fullNameLabel}</label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Alisher Navoiy"
                      className="w-full px-3.5 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] focus:outline-none focus:border-[#E50914]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.auth.roleLabel}</label>
                      <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value as UserRole)}
                        className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] focus:outline-none focus:border-[#E50914]"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {t.auth.roles[r]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">{t.auth.classSelectLabel}</label>
                      <select
                        value={regClassId}
                        onChange={(e) => setRegClassId(e.target.value)}
                        disabled={regRole !== 'student'}
                        className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] disabled:opacity-50 focus:outline-none focus:border-[#E50914]"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.auth.usernameLabel}</label>
                    <input
                      type="text"
                      value={regUsername}
                      onChange={(e) => setRegUsername(e.target.value)}
                      placeholder="user2026"
                      className="w-full px-3.5 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] focus:outline-none focus:border-[#E50914]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">{t.auth.passwordLabel}</label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full px-3.5 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] focus:outline-none focus:border-[#E50914]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
                  >
                    {loading ? t.auth.signingIn : t.auth.registerButton}
                  </button>
                </form>

                <div className="pt-3 border-t border-[#EAEAEA] dark:border-[#2A2A2A] flex items-center justify-between text-xs">
                  <span className="text-[#777777] dark:text-[#A3A3A3]">{t.auth.hasAccount}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setMode('login');
                    }}
                    className="font-semibold text-[#E50914] hover:underline cursor-pointer"
                  >
                    {t.auth.goToLogin}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
