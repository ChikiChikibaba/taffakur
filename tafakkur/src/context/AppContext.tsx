import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  ActivityItem,
  AnnouncementItem,
  AppView,
  AttendanceRecord,
  ClassGroup,
  ExamItem,
  GradeRecord,
  HomeworkItem,
  Language,
  NotificationItem,
  SchoolEventItem,
  StudentRecord,
  SubjectItem,
  TeacherRecord,
  Theme,
  TimetableSlot,
  ToastMessage,
  UserAccount,
  UserRole,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_ACTIVITIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_CLASSES,
  INITIAL_EVENTS,
  INITIAL_EXAMS,
  INITIAL_GRADES,
  INITIAL_HOMEWORK,
  INITIAL_NOTIFICATIONS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHERS,
  INITIAL_TIMETABLE,
} from '../data/mockData';
import { getT } from '../i18n/translations';

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: ReturnType<typeof getT>;
  theme: Theme;
  toggleTheme: () => void;
  view: AppView;
  setView: (v: AppView) => void;
  preselectedRole: UserRole;
  setPreselectedRole: (r: UserRole) => void;
  currentUser: UserAccount | null;
  login: (username: string, password: string, remember: boolean) => { ok: boolean; error?: string };
  registerDemo: (fullName: string, username: string, password: string, role: UserRole, classId: string) => void;
  logout: () => void;
  // Data stores
  classes: ClassGroup[];
  subjects: SubjectItem[];
  students: StudentRecord[];
  teachers: TeacherRecord[];
  timetable: TimetableSlot[];
  grades: GradeRecord[];
  attendance: AttendanceRecord[];
  homework: HomeworkItem[];
  exams: ExamItem[];
  announcements: AnnouncementItem[];
  events: SchoolEventItem[];
  notifications: NotificationItem[];
  activities: ActivityItem[];
  // Mutations
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  toggleHomeworkStatus: (id: string) => void;
  addHomework: (item: Omit<HomeworkItem, 'id'>) => void;
  addExam: (item: Omit<ExamItem, 'id'>) => void;
  addGrade: (item: Omit<GradeRecord, 'id'>) => void;
  updateGradeScore: (id: string, newScore: number) => void;
  saveClassAttendance: (classId: string, date: string, records: Record<string, AttendanceRecord['status']>) => void;
  addStudent: (item: Omit<StudentRecord, 'id'>) => void;
  deleteStudent: (id: string) => void;
  addTeacher: (item: Omit<TeacherRecord, 'id'>) => void;
  deleteTeacher: (id: string) => void;
  addClassGroup: (item: Omit<ClassGroup, 'id'>) => void;
  deleteClassGroup: (id: string) => void;
  addSubject: (item: Omit<SubjectItem, 'id'>) => void;
  addAnnouncement: (item: Omit<AnnouncementItem, 'id'>) => void;
  deleteAnnouncement: (id: string) => void;
  addEvent: (item: Omit<SchoolEventItem, 'id'>) => void;
  deleteEvent: (id: string) => void;
  // Toast
  toasts: ToastMessage[];
  pushToast: (type: ToastMessage['type'], title: string, message?: string) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_LANG_KEY = 'tafakkur_lang';
const STORAGE_THEME_KEY = 'tafakkur_theme';
const STORAGE_USER_KEY = 'tafakkur_demo_user';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved === 'uz' || saved === 'en' || saved === 'ru') return saved;
    } catch {}
    return 'uz';
  });

  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light';
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      if (saved) return JSON.parse(saved) as UserAccount;
    } catch {}
    return null;
  });

  const [view, setView] = useState<AppView>(() => (currentUser ? 'dashboard' : 'landing'));
  const [preselectedRole, setPreselectedRole] = useState<UserRole>('student');

  // Interactive Data States
  const [classes, setClasses] = useState<ClassGroup[]>(INITIAL_CLASSES);
  const [subjects, setSubjects] = useState<SubjectItem[]>(INITIAL_SUBJECTS);
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [teachers, setTeachers] = useState<TeacherRecord[]>(INITIAL_TEACHERS);
  const [timetable] = useState<TimetableSlot[]>(INITIAL_TIMETABLE);
  const [grades, setGrades] = useState<GradeRecord[]>(INITIAL_GRADES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [homework, setHomework] = useState<HomeworkItem[]>(INITIAL_HOMEWORK);
  const [exams, setExams] = useState<ExamItem[]>(INITIAL_EXAMS);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(INITIAL_ANNOUNCEMENTS);
  const [events, setEvents] = useState<SchoolEventItem[]>(INITIAL_EVENTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activities, setActivities] = useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const t = getT(lang);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
      document.documentElement.lang = lang;
    } catch {}
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch {}
  }, [theme]);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const pushToast = useCallback((type: ToastMessage['type'], title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const login = useCallback(
    (username: string, password: string, remember: boolean) => {
      const normalized = username.trim().toLowerCase();
      const found = DEMO_USERS.find(
        (u) => u.username.toLowerCase() === normalized || u.email.toLowerCase() === normalized
      );
      if (!found || found.password !== password) {
        return { ok: false, error: t.auth.invalidCredentials };
      }
      setCurrentUser(found);
      if (remember) {
        try {
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(found));
        } catch {}
      } else {
        try {
          localStorage.removeItem(STORAGE_USER_KEY);
        } catch {}
      }
      setView('dashboard');
      pushToast('success', t.auth.loginSuccess, found.fullName);
      return { ok: true };
    },
    [pushToast, t.auth.invalidCredentials, t.auth.loginSuccess]
  );

  const registerDemo = useCallback(
    (fullName: string, username: string, password: string, role: UserRole, classId: string) => {
      const newUser: UserAccount = {
        id: `u-custom-${Date.now()}`,
        username,
        password,
        role,
        fullName,
        email: `${username.toLowerCase()}@tafakkur.uz`,
        phone: '+998 90 000 00 00',
        classId: role === 'student' ? classId : undefined,
        studentIds: role === 'parent' ? ['st-1'] : undefined,
        subjectIds: role === 'teacher' ? ['s-math'] : undefined,
        title: {
          uz: `${t.auth.roles[role]} (Demo)`,
          en: `${t.auth.roles[role]} (Demo)`,
          ru: `${t.auth.roles[role]} (Демо)`,
        },
      };
      setCurrentUser(newUser);
      setView('dashboard');
      pushToast('success', t.auth.loginSuccess, fullName);
    },
    [pushToast, t.auth.loginSuccess, t.auth.roles]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {}
    setView('landing');
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const toggleHomeworkStatus = useCallback((id: string) => {
    setHomework((prev) =>
      prev.map((hw) => {
        if (hw.id !== id || hw.status === 'graded') return hw;
        const nextStatus = hw.status === 'pending' ? 'submitted' : 'pending';
        return { ...hw, status: nextStatus };
      })
    );
  }, []);

  const addHomework = useCallback((item: Omit<HomeworkItem, 'id'>) => {
    const newItem: HomeworkItem = { ...item, id: `hw-${Date.now()}` };
    setHomework((prev) => [newItem, ...prev]);
    setActivities((prev) => [
      {
        id: `ac-${Date.now()}`,
        description: item.title,
        timestamp: '2026-11-28 · Now',
        category: 'homework',
      },
      ...prev,
    ]);
  }, []);

  const addExam = useCallback((item: Omit<ExamItem, 'id'>) => {
    setExams((prev) => [{ ...item, id: `ex-${Date.now()}` }, ...prev]);
  }, []);

  const addGrade = useCallback((item: Omit<GradeRecord, 'id'>) => {
    setGrades((prev) => [{ ...item, id: `gr-${Date.now()}` }, ...prev]);
  }, []);

  const updateGradeScore = useCallback((id: string, newScore: number) => {
    const clamped = Math.max(0, Math.min(100, newScore));
    const grade5: 5 | 4 | 3 | 2 = clamped >= 86 ? 5 : clamped >= 71 ? 4 : clamped >= 56 ? 3 : 2;
    setGrades((prev) =>
      prev.map((g) => (g.id === id ? { ...g, score: clamped, grade5 } : g))
    );
  }, []);

  const saveClassAttendance = useCallback(
    (classId: string, date: string, records: Record<string, AttendanceRecord['status']>) => {
      setAttendance((prev) => {
        const filtered = prev.filter((r) => !(r.classId === classId && r.date === date));
        const additions: AttendanceRecord[] = Object.entries(records).map(([studentId, status]) => ({
          id: `att-${classId}-${studentId}-${date}`,
          studentId,
          classId,
          date,
          status,
        }));
        return [...additions, ...filtered];
      });
    },
    []
  );

  const addStudent = useCallback((item: Omit<StudentRecord, 'id'>) => {
    setStudents((prev) => [{ ...item, id: `st-${Date.now()}` }, ...prev]);
  }, []);

  const deleteStudent = useCallback((id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addTeacher = useCallback((item: Omit<TeacherRecord, 'id'>) => {
    setTeachers((prev) => [{ ...item, id: `t-${Date.now()}` }, ...prev]);
  }, []);

  const deleteTeacher = useCallback((id: string) => {
    setTeachers((prev) => prev.filter((teacher) => teacher.id !== id));
  }, []);

  const addClassGroup = useCallback((item: Omit<ClassGroup, 'id'>) => {
    setClasses((prev) => [{ ...item, id: `c-${Date.now()}` }, ...prev]);
  }, []);

  const deleteClassGroup = useCallback((id: string) => {
    setClasses((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addSubject = useCallback((item: Omit<SubjectItem, 'id'>) => {
    setSubjects((prev) => [{ ...item, id: `s-${Date.now()}` }, ...prev]);
  }, []);

  const addAnnouncement = useCallback((item: Omit<AnnouncementItem, 'id'>) => {
    setAnnouncements((prev) => [{ ...item, id: `an-${Date.now()}` }, ...prev]);
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const addEvent = useCallback((item: Omit<SchoolEventItem, 'id'>) => {
    setEvents((prev) => [{ ...item, id: `ev-${Date.now()}` }, ...prev]);
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t,
        theme,
        toggleTheme,
        view,
        setView,
        preselectedRole,
        setPreselectedRole,
        currentUser,
        login,
        registerDemo,
        logout,
        classes,
        subjects,
        students,
        teachers,
        timetable,
        grades,
        attendance,
        homework,
        exams,
        announcements,
        events,
        notifications,
        activities,
        markAllNotificationsRead,
        markNotificationRead,
        toggleHomeworkStatus,
        addHomework,
        addExam,
        addGrade,
        updateGradeScore,
        saveClassAttendance,
        addStudent,
        deleteStudent,
        addTeacher,
        deleteTeacher,
        addClassGroup,
        deleteClassGroup,
        addSubject,
        addAnnouncement,
        deleteAnnouncement,
        addEvent,
        deleteEvent,
        toasts,
        pushToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
