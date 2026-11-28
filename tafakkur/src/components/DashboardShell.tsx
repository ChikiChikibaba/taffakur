import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  GraduationCap,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BrandLogo,
  ImageWithFallback,
  LanguageSwitcher,
  Modal,
  ThemeToggle,
} from './CommonUI';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { ParentDashboard } from './dashboards/ParentDashboard';
import { StudentDashboard } from './dashboards/StudentDashboard';
import { TeacherDashboard } from './dashboards/TeacherDashboard';

export const DashboardShell: React.FC = () => {
  const {
    lang,
    t,
    currentUser,
    logout,
    setView,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const navItems = useMemo(() => {
    const role = currentUser?.role || 'student';
    if (role === 'student') {
      return [
        { id: 'overview', label: t.dashboard.navItems.overview, icon: LayoutDashboard },
        { id: 'timetable', label: t.dashboard.navItems.timetable, icon: Calendar },
        { id: 'grades', label: t.dashboard.navItems.grades, icon: GraduationCap },
        { id: 'homework', label: t.dashboard.navItems.homework, icon: CheckSquare },
        { id: 'exams', label: t.dashboard.navItems.exams, icon: BookOpen },
        { id: 'announcements', label: t.dashboard.navItems.announcements, icon: Megaphone },
      ];
    }
    if (role === 'teacher') {
      return [
        { id: 'overview', label: t.dashboard.navItems.overview, icon: LayoutDashboard },
        { id: 'classes', label: t.dashboard.navItems.classes, icon: Users },
        { id: 'attendance', label: t.dashboard.navItems.attendance, icon: ClipboardCheck },
        { id: 'gradebook', label: t.dashboard.navItems.gradebook, icon: GraduationCap },
        { id: 'homework', label: t.dashboard.navItems.homework, icon: CheckSquare },
        { id: 'exams', label: t.dashboard.navItems.exams, icon: Calendar },
      ];
    }
    if (role === 'parent') {
      return [
        { id: 'overview', label: t.dashboard.navItems.overview, icon: LayoutDashboard },
        { id: 'childProgress', label: t.dashboard.navItems.childProgress, icon: GraduationCap },
        { id: 'childAttendance', label: t.dashboard.navItems.childAttendance, icon: ClipboardCheck },
        { id: 'homework', label: t.dashboard.navItems.homework, icon: CheckSquare },
        { id: 'announcements', label: t.dashboard.navItems.announcements, icon: Megaphone },
      ];
    }
    return [
      { id: 'overview', label: t.dashboard.navItems.overview, icon: LayoutDashboard },
      { id: 'students', label: t.dashboard.navItems.students, icon: Users },
      { id: 'teachers', label: t.dashboard.navItems.teachers, icon: User },
      { id: 'subjects', label: t.dashboard.navItems.subjects, icon: BookOpen },
      { id: 'events', label: t.dashboard.navItems.events, icon: Megaphone },
    ];
  }, [currentUser?.role, t.dashboard.navItems]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeNav = navItems.find((item) => item.id === activeTab) || navItems[0];

  const handleSelectNav = (id: string) => {
    setActiveTab(id);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F7F7F7] dark:bg-[#101010] text-[#202020] dark:text-[#F2F2F2]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[#EAEAEA] dark:border-[#242424] bg-white dark:bg-[#141414] transition-all duration-200 shrink-0 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#EAEAEA] dark:border-[#242424]">
          <BrandLogo onClick={() => setView('landing')} compact={sidebarCollapsed} />
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? t.dashboard.expandMenu : t.dashboard.collapseMenu}
            className="p-1.5 rounded-md text-[#777777] hover:text-[#101010] dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-[#222222] cursor-pointer"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                title={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E50914] text-white'
                    : 'text-[#555555] dark:text-[#B5B5B5] hover:bg-[#F7F7F7] dark:hover:bg-[#202020] hover:text-[#101010] dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#EAEAEA] dark:border-[#242424] space-y-1">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium text-[#555555] dark:text-[#B5B5B5] hover:bg-[#F7F7F7] dark:hover:bg-[#202020] cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>{t.common.backToHome}</span>}
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium text-[#E50914] hover:bg-[#E50914]/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>{t.dashboard.logout}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50"
          onClick={() => setMobileNavOpen(false)}
        >
          <aside
            className="w-64 h-full bg-white dark:bg-[#141414] border-r border-[#EAEAEA] dark:border-[#242424] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#EAEAEA] dark:border-[#242424]">
              <BrandLogo onClick={() => setView('landing')} />
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-[#E50914] text-white'
                        : 'text-[#555555] dark:text-[#B5B5B5]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#EAEAEA] dark:border-[#242424] space-y-1">
              <button
                type="button"
                onClick={() => setView('landing')}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>{t.common.backToHome}</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-[#E50914] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{t.dashboard.logout}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-[#EAEAEA] dark:border-[#242424] bg-white/95 dark:bg-[#141414]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#777777] dark:text-[#999999]">
                <span>{t.auth.roles[currentUser?.role || 'student']}</span>
                <span>/</span>
                <span className="text-[#101010] dark:text-white font-semibold truncate">
                  {activeNav.label}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden md:block relative w-56">
              <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.dashboard.searchPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] focus:outline-none focus:border-[#E50914]"
              />
            </div>

            <LanguageSwitcher />
            <ThemeToggle />

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                aria-label={t.dashboard.notifications}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#E50914] text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#EAEAEA] dark:border-[#2A2A2A] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#101010] dark:text-white">
                      {t.dashboard.notifications}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#E50914] hover:underline cursor-pointer"
                      >
                        {t.dashboard.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-center text-[#777777]">
                        {t.dashboard.noNotifications}
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`w-full text-left p-3.5 hover:bg-[#F7F7F7] dark:hover:bg-[#222222] transition-colors cursor-pointer ${
                            !n.read ? 'bg-[#E50914]/[0.04]' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] text-[#777777]">
                            <span className="font-semibold text-[#101010] dark:text-white">
                              {n.title[lang]}
                            </span>
                            <span>{n.time}</span>
                          </div>
                          <p className="mt-1 text-xs text-[#555555] dark:text-[#B5B5B5]">
                            {n.message[lang]}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] cursor-pointer"
              >
                <ImageWithFallback
                  src={currentUser?.avatar}
                  alt={currentUser?.fullName || 'User'}
                  className="w-7 h-7 rounded object-cover"
                />
                <span className="hidden sm:inline text-xs font-semibold max-w-[110px] truncate">
                  {currentUser?.fullName}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#777777]" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] shadow-xl z-40 py-1">
                  <div className="px-3.5 py-2 border-b border-[#EAEAEA] dark:border-[#2A2A2A]">
                    <p className="text-xs font-bold text-[#101010] dark:text-white truncate">
                      {currentUser?.fullName}
                    </p>
                    <p className="text-[11px] text-[#777777] truncate">
                      {currentUser?.title?.[lang] || t.auth.roles[currentUser?.role || 'student']}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setProfileModalOpen(true);
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#F7F7F7] dark:hover:bg-[#222222] cursor-pointer"
                  >
                    {t.dashboard.profile}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setView('landing');
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#F7F7F7] dark:hover:bg-[#222222] cursor-pointer"
                  >
                    {t.common.backToHome}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-[#E50914] hover:bg-[#E50914]/10 cursor-pointer"
                  >
                    {t.dashboard.logout}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Active Role Dashboard Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentUser?.role === 'student' && (
            <StudentDashboard
              activeTab={activeTab}
              searchQuery={searchQuery}
              onNavigate={setActiveTab}
            />
          )}
          {currentUser?.role === 'teacher' && (
            <TeacherDashboard
              activeTab={activeTab}
              searchQuery={searchQuery}
              onNavigate={setActiveTab}
            />
          )}
          {currentUser?.role === 'parent' && (
            <ParentDashboard
              activeTab={activeTab}
              searchQuery={searchQuery}
              onNavigate={setActiveTab}
            />
          )}
          {currentUser?.role === 'admin' && (
            <AdminDashboard activeTab={activeTab} searchQuery={searchQuery} />
          )}
        </main>
      </div>

      {/* Profile Modal */}
      <Modal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title={t.dashboard.profile}
      >
        {currentUser && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4">
              <ImageWithFallback
                src={currentUser.avatar}
                alt={currentUser.fullName}
                className="w-16 h-16 rounded-lg object-cover border border-[#EAEAEA] dark:border-[#2A2A2A]"
              />
              <div>
                <h4 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                  {currentUser.fullName}
                </h4>
                <p className="text-xs text-[#E50914] font-semibold">
                  {currentUser.title?.[lang] || t.auth.roles[currentUser.role]}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#EAEAEA] dark:border-[#2A2A2A] text-xs">
              <div>
                <span className="text-[#777777] block">{t.auth.usernameLabel}</span>
                <span className="font-mono font-semibold">{currentUser.username}</span>
              </div>
              <div>
                <span className="text-[#777777] block">{t.landing.contactEmailLabel}</span>
                <span className="font-semibold">{currentUser.email}</span>
              </div>
              <div>
                <span className="text-[#777777] block">{t.landing.contactPhoneLabel}</span>
                <span className="font-mono font-semibold">{currentUser.phone}</span>
              </div>
              <div>
                <span className="text-[#777777] block">{t.auth.roleLabel}</span>
                <span className="font-semibold">{t.auth.roles[currentUser.role]}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
