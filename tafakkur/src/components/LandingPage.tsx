import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/mockData';
import { AnnouncementItem, UserRole } from '../types';
import {
  BrandLogo,
  ImageWithFallback,
  LanguageSwitcher,
  Modal,
  ThemeToggle,
} from './CommonUI';

export const LandingPage: React.FC = () => {
  const {
    lang,
    t,
    setView,
    setPreselectedRole,
    currentUser,
    announcements,
    events,
    pushToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRoleTab, setActiveRoleTab] = useState<UserRole>('student');
  const [newsCategory, setNewsCategory] = useState<'all' | 'academic' | 'olympiad' | 'campus'>('all');
  const [newsQuery, setNewsQuery] = useState('');
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementItem | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const openRoleLogin = (role: UserRole) => {
    setPreselectedRole(role);
    setView('login');
  };

  const filteredAnnouncements = announcements.filter((item) => {
    const matchesCat = newsCategory === 'all' || item.category === newsCategory;
    const q = newsQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title[lang].toLowerCase().includes(q) ||
      item.excerpt[lang].toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim());
    if (!contactName.trim() || !contactPhone.trim() || !emailOk || contactMessage.trim().length < 5) {
      setContactError(t.landing.formValidationError);
      return;
    }
    setContactError('');
    setContactSubmitted(true);
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setContactMessage('');
    pushToast('success', t.landing.formSuccessTitle, t.landing.formSuccessMsg);
  };

  const roleOrder: UserRole[] = ['student', 'teacher', 'parent', 'admin'];
  const currentRoleCopy = t.landing.roleTabs[activeRoleTab];

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F7] dark:bg-[#101010] text-[#202020] dark:text-[#F2F2F2]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#EAEAEA] dark:border-[#242424] bg-white/95 dark:bg-[#101010]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <BrandLogo onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#555555] dark:text-[#B5B5B5]">
            <a
              href="#platform"
              className="hover:text-[#101010] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.platform}
            </a>
            <a
              href="#programs"
              className="hover:text-[#101010] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.programs}
            </a>
            <a
              href="#news"
              className="hover:text-[#101010] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.news}
            </a>
            <a
              href="#contact"
              className="hover:text-[#101010] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.contact}
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <LanguageSwitcher />
            <ThemeToggle />
            {currentUser ? (
              <button
                type="button"
                onClick={() => setView('dashboard')}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.portal}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView('login')}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.login}
              </button>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="p-2 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#EAEAEA] dark:border-[#242424] bg-white dark:bg-[#141414] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <a
                href="#platform"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#202020] dark:text-[#E5E5E5]"
              >
                {t.nav.platform}
              </a>
              <a
                href="#programs"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#202020] dark:text-[#E5E5E5]"
              >
                {t.nav.programs}
              </a>
              <a
                href="#news"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#202020] dark:text-[#E5E5E5]"
              >
                {t.nav.news}
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-[#202020] dark:text-[#E5E5E5]"
              >
                {t.nav.contact}
              </a>
            </div>
            <div className="pt-2 border-t border-[#EAEAEA] dark:border-[#242424] flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setView(currentUser ? 'dashboard' : 'login');
                }}
                className="flex-1 py-2.5 text-sm font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
              >
                {currentUser ? t.nav.portal : t.nav.login}
              </button>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setView('register');
                  }}
                  className="flex-1 py-2.5 text-sm font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] text-[#101010] dark:text-white cursor-pointer"
                >
                  {t.nav.register}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white dark:bg-[#141414] border-b border-[#EAEAEA] dark:border-[#242424]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold tracking-wide text-[#E50914] mb-4">
                  {t.landing.heroKicker}
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-[#101010] dark:text-white leading-[1.1]"
                  style={{ fontSize: 'clamp(2.15rem, 3.6vw, 3.35rem)', textWrap: 'balance' }}
                >
                  {t.landing.heroTitle}
                </h1>
                <p className="mt-5 text-base sm:text-lg text-[#555555] dark:text-[#B5B5B5] leading-relaxed max-w-xl">
                  {t.landing.heroSubtitle}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setView(currentUser ? 'dashboard' : 'login')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{currentUser ? t.nav.portal : t.landing.heroPrimaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  {!currentUser && (
                    <button
                      type="button"
                      onClick={() => setView('register')}
                      className="inline-flex items-center px-6 py-3 text-sm font-semibold rounded-md border border-[#101010] dark:border-[#3A3A3A] text-[#101010] dark:text-white hover:bg-[#101010] hover:text-white dark:hover:bg-white dark:hover:text-[#101010] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.landing.heroSecondaryCta}
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="relative w-full rounded-lg overflow-hidden border border-[#EAEAEA] dark:border-[#2A2A2A] min-h-[280px] lg:min-h-[400px]">
                  <ImageWithFallback
                    src={ASSETS.heroCampus}
                    alt={t.landing.heroPhotoCaption}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5">
                    <p className="text-xs sm:text-sm font-medium text-white">
                      {t.landing.heroPhotoCaption}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-column Stats Strip */}
            <div className="mt-12 pt-10 border-t border-[#EAEAEA] dark:border-[#242424] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {t.landing.stats.map((stat) => (
                <div key={stat.label} className="space-y-1">
                  <div className="font-display text-3xl sm:text-4xl font-bold text-[#101010] dark:text-white tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-sm font-semibold text-[#202020] dark:text-[#E5E5E5]">
                    {stat.label}
                  </div>
                  <div className="text-xs text-[#777777] dark:text-[#999999]">{stat.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Capabilities & Role Tabs */}
        <section id="platform" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101010] dark:text-white">
                {t.landing.rolesSectionTitle}
              </h2>
              <p className="mt-2 text-base text-[#555555] dark:text-[#B5B5B5]">
                {t.landing.rolesSectionSubtitle}
              </p>
            </div>

            {/* Interactive Role Segmented Control */}
            <div className="mt-8 inline-flex flex-wrap items-center gap-1 p-1 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
              {roleOrder.map((roleKey) => {
                const active = activeRoleTab === roleKey;
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => setActiveRoleTab(roleKey)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#101010] text-white dark:bg-[#E50914] dark:text-white'
                        : 'text-[#555555] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white'
                    }`}
                  >
                    {t.landing.roleTabs[roleKey].label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 p-6 sm:p-8 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#101010] dark:text-white">
                    {currentRoleCopy.heading}
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-[#555555] dark:text-[#B5B5B5] leading-relaxed">
                    {currentRoleCopy.description}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {currentRoleCopy.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-sm text-[#202020] dark:text-[#E5E5E5]">
                        <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded bg-[#E50914]/10 text-[#E50914] shrink-0">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-8 pt-6 border-t border-[#EAEAEA] dark:border-[#2A2A2A]">
                  <button
                    type="button"
                    onClick={() => openRoleLogin(activeRoleTab)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white transition-colors cursor-pointer"
                  >
                    <span>{currentRoleCopy.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 rounded-lg overflow-hidden border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-col">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ImageWithFallback
                    src={ASSETS.scienceLab}
                    alt={t.landing.labTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h4 className="font-display text-lg font-semibold text-[#101010] dark:text-white">
                    {t.landing.labTitle}
                  </h4>
                  <p className="mt-1.5 text-sm text-[#555555] dark:text-[#B5B5B5] leading-relaxed">
                    {t.landing.labSubtitle}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* People: Faculty & Students */}
        <section id="programs" className="py-16 lg:py-20 bg-white dark:bg-[#141414] border-y border-[#EAEAEA] dark:border-[#242424]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101010] dark:text-white">
                {t.landing.peopleTitle}
              </h2>
              <p className="mt-2 text-base text-[#555555] dark:text-[#B5B5B5]">
                {t.landing.peopleSubtitle}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <article className="p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#181818] flex flex-col sm:flex-row gap-6 items-start">
                <ImageWithFallback
                  src={ASSETS.teacherPortrait}
                  alt="Dilbar Saidova"
                  className="w-24 h-24 rounded-lg object-cover shrink-0 border border-[#EAEAEA] dark:border-[#2A2A2A]"
                />
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                    Dilbar Saidova
                  </h3>
                  <p className="text-xs font-medium text-[#777777] dark:text-[#A3A3A3]">
                    {t.landing.teacherSpotlightRole}
                  </p>
                  <p className="text-sm text-[#333333] dark:text-[#D4D4D4] leading-relaxed">
                    {t.landing.teacherSpotlightQuote}
                  </p>
                </div>
              </article>

              <article className="p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#181818] flex flex-col sm:flex-row gap-6 items-start">
                <ImageWithFallback
                  src={ASSETS.studentPortrait}
                  alt="Aziza Karimova"
                  className="w-24 h-24 rounded-lg object-cover shrink-0 border border-[#EAEAEA] dark:border-[#2A2A2A]"
                />
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                    Aziza Karimova
                  </h3>
                  <p className="text-xs font-medium text-[#777777] dark:text-[#A3A3A3]">
                    {t.landing.studentSpotlightRole}
                  </p>
                  <p className="text-sm text-[#333333] dark:text-[#D4D4D4] leading-relaxed">
                    {t.landing.studentSpotlightQuote}
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Announcements & Events */}
        <section id="news" className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101010] dark:text-white">
                  {t.landing.newsTitle}
                </h2>
                <p className="mt-2 text-base text-[#555555] dark:text-[#B5B5B5]">
                  {t.landing.newsSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={newsQuery}
                    onChange={(e) => setNewsQuery(e.target.value)}
                    placeholder={t.common.search}
                    className="pl-9 pr-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                  />
                </div>
                <div className="inline-flex items-center p-1 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
                  {(['all', 'academic', 'olympiad', 'campus'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewsCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        newsCategory === cat
                          ? 'bg-[#101010] text-white dark:bg-[#E50914] dark:text-white'
                          : 'text-[#666666] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white'
                      }`}
                    >
                      {cat === 'all' ? t.common.all : t.dashboard.categories[cat]}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Announcements Column */}
              <div className="lg:col-span-7 space-y-4">
                {filteredAnnouncements.length === 0 ? (
                  <div className="p-8 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-center text-sm text-[#777777]">
                    {t.common.noData}
                  </div>
                ) : (
                  filteredAnnouncements.map((item) => (
                    <article
                      key={item.id}
                      className="p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] hover:border-[#101010] dark:hover:border-[#444444] transition-colors"
                    >
                      <div className="flex items-center gap-2 text-xs text-[#777777] dark:text-[#999999] mb-2">
                        <span className="font-semibold text-[#E50914]">
                          {t.dashboard.categories[item.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{item.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.author}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                        {item.title[lang]}
                      </h3>
                      <p className="mt-2 text-sm text-[#555555] dark:text-[#B5B5B5] leading-relaxed">
                        {item.excerpt[lang]}
                      </p>
                      <button
                        type="button"
                        onClick={() => setSelectedAnnouncement(item)}
                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E50914] hover:text-[#B80710] cursor-pointer"
                      >
                        <span>{t.common.viewDetails}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </article>
                  ))
                )}
              </div>

              {/* Events Column */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <ImageWithFallback
                      src={ASSETS.olympiadHall}
                      alt={t.landing.upcomingEventsTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white mb-4">
                      {t.landing.upcomingEventsTitle}
                    </h3>
                    <div className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                      {events.map((ev) => (
                        <div key={ev.id} className="py-3.5 first:pt-0 last:pb-0">
                          <div className="flex items-center gap-2 text-xs text-[#777777] dark:text-[#999999] tabular-nums">
                            <Calendar className="w-3.5 h-3.5 text-[#E50914]" />
                            <span>{ev.date}</span>
                            <span aria-hidden="true">·</span>
                            <span>{ev.time}</span>
                          </div>
                          <h4 className="mt-1 text-sm font-semibold text-[#101010] dark:text-white">
                            {ev.title[lang]}
                          </h4>
                          <p className="mt-1 text-xs text-[#666666] dark:text-[#A3A3A3]">
                            {ev.location[lang]}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-16 lg:py-20 bg-white dark:bg-[#141414] border-t border-[#EAEAEA] dark:border-[#242424]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101010] dark:text-white">
                    {t.landing.contactTitle}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-[#555555] dark:text-[#B5B5B5]">
                    {t.landing.contactSubtitle}
                  </p>
                </div>

                <dl className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#E50914] mt-1 shrink-0" />
                    <div>
                      <dt className="font-semibold text-[#101010] dark:text-white">
                        {t.landing.contactAddressLabel}
                      </dt>
                      <dd className="text-[#555555] dark:text-[#B5B5B5]">
                        {t.landing.contactAddress}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#E50914] mt-1 shrink-0" />
                    <div>
                      <dt className="font-semibold text-[#101010] dark:text-white">
                        {t.landing.contactPhoneLabel}
                      </dt>
                      <dd className="text-[#555555] dark:text-[#B5B5B5] tabular-nums">
                        {t.landing.contactPhone}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#E50914] mt-1 shrink-0" />
                    <div>
                      <dt className="font-semibold text-[#101010] dark:text-white">
                        {t.landing.contactEmailLabel}
                      </dt>
                      <dd className="text-[#555555] dark:text-[#B5B5B5]">
                        {t.landing.contactEmail}
                      </dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#E50914] mt-1 shrink-0" />
                    <div>
                      <dt className="font-semibold text-[#101010] dark:text-white">
                        {t.landing.contactHoursLabel}
                      </dt>
                      <dd className="text-[#555555] dark:text-[#B5B5B5]">
                        {t.landing.contactHours}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  noValidate
                  className="p-6 sm:p-8 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#181818] space-y-4"
                >
                  {contactError && (
                    <div className="p-3 rounded-md bg-[#E50914]/10 border border-[#E50914]/30 text-xs font-medium text-[#E50914]">
                      {contactError}
                    </div>
                  )}
                  {contactSubmitted && (
                    <div className="p-3 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      {t.landing.formSuccessTitle}: {t.landing.formSuccessMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#202020] dark:text-[#E5E5E5] mb-1.5">
                        {t.landing.formName}
                      </label>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#101010] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#202020] dark:text-[#E5E5E5] mb-1.5">
                        {t.landing.formPhone}
                      </label>
                      <input
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#101010] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202020] dark:text-[#E5E5E5] mb-1.5">
                      {t.landing.formEmail}
                    </label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="name@example.uz"
                      className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#101010] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#202020] dark:text-[#E5E5E5] mb-1.5">
                      {t.landing.formMessage}
                    </label>
                    <textarea
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#101010] text-[#101010] dark:text-white focus:outline-none focus:border-[#E50914]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-6 py-2.5 text-sm font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white transition-colors cursor-pointer"
                  >
                    {t.landing.formSend}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#101010] text-white border-t border-[#242424]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#E50914] text-white">
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                    <path d="M4 5h16v3.2H13.6V19h-3.2V8.2H4V5z" />
                  </svg>
                </span>
                <span className="font-display text-base font-bold">Tafakkur</span>
              </div>
              <p className="mt-2 text-xs text-[#A3A3A3] max-w-md">{t.landing.footerDesc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#CCCCCC]">
              <a href="#platform" className="hover:text-white">
                {t.nav.platform}
              </a>
              <a href="#programs" className="hover:text-white">
                {t.nav.programs}
              </a>
              <a href="#news" className="hover:text-white">
                {t.nav.news}
              </a>
              <a href="#contact" className="hover:text-white">
                {t.nav.contact}
              </a>
              <button
                type="button"
                onClick={() => setView('login')}
                className="text-[#E50914] font-semibold hover:underline cursor-pointer"
              >
                {t.nav.login}
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#242424] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#888888]">
            <span>{t.landing.footerNote}</span>
            <span>{t.brandTag}</span>
          </div>
        </div>
      </footer>

      {/* Announcement Detail Modal */}
      <Modal
        open={Boolean(selectedAnnouncement)}
        onClose={() => setSelectedAnnouncement(null)}
        title={selectedAnnouncement ? selectedAnnouncement.title[lang] : ''}
      >
        {selectedAnnouncement && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#777777] dark:text-[#A3A3A3]">
              <span className="font-semibold text-[#E50914]">
                {t.dashboard.categories[selectedAnnouncement.category]}
              </span>
              <span>·</span>
              <span className="tabular-nums">{selectedAnnouncement.date}</span>
              <span>·</span>
              <span>{selectedAnnouncement.author}</span>
            </div>
            <p className="text-sm text-[#202020] dark:text-[#E5E5E5] leading-relaxed">
              {selectedAnnouncement.body[lang]}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAnnouncement(null)}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#101010] dark:bg-white text-white dark:text-[#101010] cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
