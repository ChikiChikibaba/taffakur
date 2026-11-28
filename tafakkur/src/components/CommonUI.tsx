import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Info,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Language } from '../types';

export const BrandLogo: React.FC<{ onClick?: () => void; compact?: boolean }> = ({
  onClick,
  compact = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
    >
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#E50914] text-white shrink-0">
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M4 5h16v3.2H13.6V19h-3.2V8.2H4V5z" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[#101010] dark:text-white">
          Tafakkur
        </span>
      )}
    </button>
  );
};

export const LanguageSwitcher: React.FC<{ variant?: 'compact' | 'full' }> = ({
  variant = 'compact',
}) => {
  const { lang, setLang } = useApp();
  const options: { code: Language; label: string }[] = [
    { code: 'uz', label: 'UZ' },
    { code: 'en', label: 'EN' },
    { code: 'ru', label: 'RU' },
  ];

  return (
    <div
      role="group"
      aria-label="Language selector"
      className="inline-flex items-center p-0.5 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#181818] shrink-0"
    >
      {options.map((opt) => {
        const active = lang === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLang(opt.code)}
            className={`px-2 py-1 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[#101010] text-white dark:bg-[#E50914] dark:text-white'
                : 'text-[#777777] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white'
            }`}
          >
            {variant === 'full'
              ? opt.code === 'uz'
                ? 'O‘zb'
                : opt.code === 'en'
                  ? 'Eng'
                  : 'Рус'
              : opt.label}
          </button>
        );
      })}
    </div>
  );
};

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme, t } = useApp();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'light' ? t.common.darkMode : t.common.lightMode}
      title={theme === 'light' ? t.common.darkMode : t.common.lightMode}
      className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-[#202020] dark:text-[#E5E5E5] hover:border-[#101010] dark:hover:border-[#555555] transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
    >
      {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
    </button>
  );
};

export const ImageWithFallback: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EFEFEF] dark:bg-[#1E1E1E] text-[#777777] dark:text-[#999999] p-4 text-center ${className}`}
      >
        <GraduationCap className="w-8 h-8 mb-2 opacity-60" />
        <span className="text-xs font-medium">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-[#202020] dark:text-[#F2F2F2] shadow-xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAEAEA] dark:border-[#2A2A2A]">
          <h3 className="font-display text-base font-semibold text-[#101010] dark:text-white">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-md text-[#777777] hover:text-[#101010] dark:hover:text-white hover:bg-[#F7F7F7] dark:hover:bg-[#242424] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}> = ({ open, onClose, onConfirm, title, message }) => {
  const { t } = useApp();
  return (
    <Modal open={open} onClose={onClose} title={title || t.common.confirmTitle} maxWidth="max-w-sm">
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-md bg-[#E50914]/10 text-[#E50914] shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="text-sm text-[#444444] dark:text-[#CCCCCC] leading-relaxed">
            {message || t.common.confirmDelete}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] text-[#202020] dark:text-[#E5E5E5] hover:bg-[#F7F7F7] dark:hover:bg-[#242424] transition-colors cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium rounded-md bg-[#E50914] hover:bg-[#B80710] text-white transition-colors cursor-pointer"
          >
            {t.common.confirmYes}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 p-3.5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] shadow-lg"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          )}
          {toast.type === 'error' && (
            <AlertTriangle className="w-5 h-5 text-[#E50914] shrink-0 mt-0.5" />
          )}
          {toast.type === 'info' && (
            <Info className="w-5 h-5 text-[#202020] dark:text-white shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#101010] dark:text-white">{toast.title}</p>
            {toast.message && (
              <p className="text-xs text-[#777777] dark:text-[#A3A3A3] mt-0.5">{toast.message}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            aria-label="Dismiss"
            className="text-[#777777] hover:text-[#101010] dark:hover:text-white p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export interface CalendarMarker {
  date: string; // YYYY-MM-DD
  label: string;
  type: 'exam' | 'event' | 'homework';
}

export const InteractiveCalendar: React.FC<{
  markers: CalendarMarker[];
}> = ({ markers }) => {
  const { t } = useApp();
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // 0-indexed: 11 = Dec, 10 = Nov
  const [selectedDate, setSelectedDate] = useState('2026-12-04');

  useEffect(() => {
    setMonth(10); // Start on Nov 2026 (current date in platform)
    setSelectedDate('2026-11-28');
  }, []);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Mon-first grid

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const dayHeaders = [
    t.dashboard.daysShort[1],
    t.dashboard.daysShort[2],
    t.dashboard.daysShort[3],
    t.dashboard.daysShort[4],
    t.dashboard.daysShort[5],
    t.dashboard.daysShort[6],
    t.dashboard.daysShort[0],
  ];

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const selectedMarkers = markers.filter((m) => m.date === selectedDate);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-display text-sm font-semibold text-[#101010] dark:text-white tabular-nums">
          {t.dashboard.months[month]} {year}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="p-1.5 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] hover:bg-[#F7F7F7] dark:hover:bg-[#242424] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="p-1.5 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] hover:bg-[#F7F7F7] dark:hover:bg-[#242424] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {dayHeaders.map((d) => (
          <div key={d} className="text-[11px] font-medium text-[#777777] dark:text-[#999999] py-1">
            {d}
          </div>
        ))}
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayMarkers = markers.filter((m) => m.date === dateStr);
          const isSelected = selectedDate === dateStr;
          const isToday = dateStr === '2026-11-28';

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDate(dateStr)}
              className={`relative h-9 rounded-md text-xs font-medium tabular-nums transition-colors cursor-pointer flex flex-col items-center justify-center ${
                isSelected
                  ? 'bg-[#E50914] text-white'
                  : isToday
                    ? 'bg-[#101010] text-white dark:bg-white dark:text-[#101010]'
                    : 'hover:bg-[#F7F7F7] dark:hover:bg-[#242424] text-[#202020] dark:text-[#E5E5E5]'
              }`}
            >
              <span>{day}</span>
              {dayMarkers.length > 0 && (
                <span
                  className={`w-3.5 h-0.5 mt-0.5 rounded-sm ${
                    isSelected ? 'bg-white' : 'bg-[#E50914]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-3 border-t border-[#EAEAEA] dark:border-[#2A2A2A] space-y-2">
        <p className="text-xs font-medium text-[#777777] dark:text-[#999999] tabular-nums">
          {selectedDate}
        </p>
        {selectedMarkers.length === 0 ? (
          <p className="text-xs text-[#777777] dark:text-[#888888]">{t.common.noData}</p>
        ) : (
          <ul className="space-y-1.5">
            {selectedMarkers.map((m, i) => (
              <li
                key={i}
                className="flex items-center justify-between gap-2 text-xs py-1.5 px-2.5 rounded-md bg-[#F7F7F7] dark:bg-[#222222]"
              >
                <span className="font-medium text-[#101010] dark:text-white truncate">{m.label}</span>
                <span className="text-[11px] font-mono text-[#E50914] shrink-0 uppercase">
                  {m.type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
