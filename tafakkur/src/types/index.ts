export type Language = 'uz' | 'en' | 'ru';
export type Theme = 'light' | 'dark';
export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';
export type AppView = 'landing' | 'login' | 'register' | 'dashboard';

export interface LocalizedText {
  uz: string;
  en: string;
  ru: string;
}

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  avatar?: string;
  classId?: string; // for student
  studentIds?: string[]; // for parent
  subjectIds?: string[]; // for teacher
  title?: LocalizedText;
}

export interface ClassGroup {
  id: string;
  name: string;
  gradeLevel: number;
  homeroomTeacherId: string;
  room: string;
  studentCount: number;
  averageGpa: number;
  attendanceRate: number;
}

export interface SubjectItem {
  id: string;
  code: string;
  name: LocalizedText;
  teacherId: string;
  hoursPerWeek: number;
  department: LocalizedText;
}

export interface StudentRecord {
  id: string;
  studentCode: string;
  fullName: string;
  classId: string;
  gpa: number;
  attendanceRate: number;
  parentName: string;
  parentPhone: string;
  email: string;
  status: 'active' | 'honor' | 'support';
  avatar?: string;
}

export interface TeacherRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  subjectId: string;
  assignedClassIds: string[];
  experienceYears: number;
  qualification: LocalizedText;
  email: string;
  phone: string;
  avatar?: string;
}

export interface TimetableSlot {
  id: string;
  dayIndex: number; // 1 = Mon ... 6 = Sat
  period: number;
  startTime: string;
  endTime: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  room: string;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  subjectId: string;
  classId: string;
  score: number; // 1-100 or 5-point mapped
  grade5: 5 | 4 | 3 | 2;
  date: string;
  assessmentType: 'quiz' | 'midterm' | 'lab' | 'oral' | 'final';
  comment: LocalizedText;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string;
  status: 'present' | 'late' | 'absent' | 'excused';
  note?: string;
}

export interface HomeworkItem {
  id: string;
  classId: string;
  subjectId: string;
  teacherId: string;
  title: LocalizedText;
  description: LocalizedText;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded';
  maxScore: number;
  earnedScore?: number;
}

export interface ExamItem {
  id: string;
  classId: string;
  subjectId: string;
  title: LocalizedText;
  date: string;
  time: string;
  room: string;
  durationMinutes: number;
  format: 'written' | 'practical' | 'oral';
}

export interface AnnouncementItem {
  id: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  category: 'academic' | 'olympiad' | 'campus' | 'urgent';
  date: string;
  author: string;
  audience: UserRole | 'all';
}

export interface SchoolEventItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  date: string;
  time: string;
  location: LocalizedText;
  category: 'academic' | 'olympiad' | 'campus';
  image?: string;
}

export interface NotificationItem {
  id: string;
  title: LocalizedText;
  message: LocalizedText;
  time: string;
  read: boolean;
  type: 'grade' | 'homework' | 'attendance' | 'announcement';
}

export interface ActivityItem {
  id: string;
  description: LocalizedText;
  timestamp: string;
  category: 'grade' | 'homework' | 'attendance' | 'exam';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}
