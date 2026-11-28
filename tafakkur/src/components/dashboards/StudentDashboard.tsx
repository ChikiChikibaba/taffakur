import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  Phone,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MONTHLY_GPA_SERIES } from '../../data/mockData';
import { AttendanceDonutChart, PerformanceLineChart } from '../Charts';
import { CalendarMarker, ImageWithFallback, InteractiveCalendar } from '../CommonUI';

interface Props {
  activeTab: string;
  searchQuery: string;
  onNavigate: (tab: string) => void;
}

export const StudentDashboard: React.FC<Props> = ({ activeTab, searchQuery, onNavigate }) => {
  const {
    lang,
    t,
    currentUser,
    classes,
    subjects,
    teachers,
    students,
    timetable,
    grades,
    attendance,
    homework,
    exams,
    announcements,
    events,
    activities,
    toggleHomeworkStatus,
    pushToast,
  } = useApp();

  const [hwFilter, setHwFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [gradeSubjectFilter, setGradeSubjectFilter] = useState<string>('all');
  const [gradeSort, setGradeSort] = useState<'date' | 'score'>('date');
  const [selectedDay, setSelectedDay] = useState<number>(6); // Saturday 2026-11-28

  const studentRecord =
    students.find((s) => s.fullName === currentUser?.fullName) || students[0];
  const studentClassId = currentUser?.classId || studentRecord?.classId || 'c-10a';
  const studentClass = classes.find((c) => c.id === studentClassId);

  const studentGrades = useMemo(
    () => grades.filter((g) => g.studentId === (studentRecord?.id || 'st-1')),
    [grades, studentRecord?.id]
  );

  const studentAttendance = useMemo(
    () => attendance.filter((a) => a.studentId === (studentRecord?.id || 'st-1')),
    [attendance, studentRecord?.id]
  );

  const classHomework = useMemo(
    () => homework.filter((h) => h.classId === studentClassId),
    [homework, studentClassId]
  );

  const classExams = useMemo(
    () => exams.filter((ex) => ex.classId === studentClassId),
    [exams, studentClassId]
  );

  const classTimetable = useMemo(
    () => timetable.filter((slot) => slot.classId === studentClassId),
    [timetable, studentClassId]
  );

  const attCounts = useMemo(() => {
    const counts = { present: 0, late: 0, absent: 0, excused: 0 };
    studentAttendance.forEach((a) => {
      counts[a.status] += 1;
    });
    return counts;
  }, [studentAttendance]);

  const pendingHwCount = classHomework.filter((h) => h.status === 'pending').length;

  const getSubject = (id: string) => subjects.find((s) => s.id === id);
  const getTeacher = (id: string) => teachers.find((tc) => tc.id === id);

  const filteredGrades = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studentGrades
      .filter((g) => {
        const subj = getSubject(g.subjectId);
        const matchesSubj = gradeSubjectFilter === 'all' || g.subjectId === gradeSubjectFilter;
        const matchesSearch =
          !q ||
          (subj && subj.name[lang].toLowerCase().includes(q)) ||
          g.comment[lang].toLowerCase().includes(q);
        return matchesSubj && matchesSearch;
      })
      .sort((a, b) => (gradeSort === 'score' ? b.score - a.score : b.date.localeCompare(a.date)));
  }, [studentGrades, gradeSubjectFilter, gradeSort, searchQuery, lang, subjects]);

  const filteredHomework = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return classHomework.filter((h) => {
      const subj = getSubject(h.subjectId);
      const matchesStatus = hwFilter === 'all' || h.status === hwFilter;
      const matchesSearch =
        !q ||
        h.title[lang].toLowerCase().includes(q) ||
        (subj && subj.name[lang].toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [classHomework, hwFilter, searchQuery, lang, subjects]);

  const calendarMarkers: CalendarMarker[] = useMemo(() => {
    const list: CalendarMarker[] = [];
    classExams.forEach((ex) =>
      list.push({ date: ex.date, label: ex.title[lang], type: 'exam' })
    );
    classHomework.forEach((hw) =>
      list.push({ date: hw.dueDate, label: hw.title[lang], type: 'homework' })
    );
    events.forEach((ev) =>
      list.push({ date: ev.date, label: ev.title[lang], type: 'event' })
    );
    return list;
  }, [classExams, classHomework, events, lang]);

  const lineData = MONTHLY_GPA_SERIES.map((pt) => ({
    label: t.dashboard.months[pt.monthIdx].slice(0, 3),
    value: pt.studentGpa,
    secondaryValue: pt.schoolGpa,
  }));

  if (activeTab === 'timetable') {
    const days = [1, 2, 3, 4, 5, 6];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.weeklyTimetable}
            </h2>
            <p className="text-xs text-[#777777] dark:text-[#A3A3A3] mt-0.5">
              {t.common.class}: {studentClass?.name} · {t.common.room} {studentClass?.room}
            </p>
          </div>
          <div className="flex flex-wrap gap-1 p-1 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
            {days.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDay(d)}
                className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer transition-colors ${
                  selectedDay === d
                    ? 'bg-[#E50914] text-white'
                    : 'text-[#666666] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white'
                }`}
              >
                {t.dashboard.days[d]}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555] dark:text-[#A3A3A3]">
                <tr>
                  <th className="py-3 px-4 w-16">#</th>
                  <th className="py-3 px-4">{t.common.time}</th>
                  <th className="py-3 px-4">{t.common.subject}</th>
                  <th className="py-3 px-4">{t.common.teacher}</th>
                  <th className="py-3 px-4 text-right">{t.common.room}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                {classTimetable
                  .filter((s) => s.dayIndex === selectedDay)
                  .sort((a, b) => a.period - b.period)
                  .map((slot) => {
                    const subj = getSubject(slot.subjectId);
                    const tch = getTeacher(slot.teacherId);
                    return (
                      <tr key={slot.id} className="hover:bg-[#F7F7F7]/60 dark:hover:bg-[#202020]">
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#777777]">
                          {slot.period}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-[#101010] dark:text-white">
                          {slot.startTime} – {slot.endTime}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#101010] dark:text-white">
                          {subj?.name[lang]}
                        </td>
                        <td className="py-3.5 px-4 text-[#555555] dark:text-[#B5B5B5]">
                          {tch?.fullName}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs tabular-nums text-[#E50914] font-semibold">
                          {slot.room}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'grades') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.navItems.grades}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={gradeSubjectFilter}
              onChange={(e) => setGradeSubjectFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-[#101010] dark:text-white"
            >
              <option value="all">{t.common.all}</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name[lang]}
                </option>
              ))}
            </select>
            <select
              value={gradeSort}
              onChange={(e) => setGradeSort(e.target.value as 'date' | 'score')}
              className="px-3 py-1.5 text-xs font-medium rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-[#101010] dark:text-white"
            >
              <option value="date">{t.common.date}</option>
              <option value="score">{t.common.score}</option>
            </select>
          </div>
        </div>

        {/* Subjects Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subj) => {
            const tch = getTeacher(subj.teacherId);
            const subjGrades = studentGrades.filter((g) => g.subjectId === subj.id);
            const avg =
              subjGrades.length > 0
                ? Math.round(
                    subjGrades.reduce((acc, g) => acc + g.score, 0) / subjGrades.length
                  )
                : 90;
            return (
              <div
                key={subj.id}
                className="p-4 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#777777] dark:text-[#999999]">
                  <span className="font-mono">{subj.code}</span>
                  <span>
                    {subj.hoursPerWeek} {t.common.hoursWeek}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-[#101010] dark:text-white">
                  {subj.name[lang]}
                </h3>
                <div className="flex items-center justify-between pt-2 border-t border-[#EAEAEA] dark:border-[#2A2A2A] text-xs">
                  <span className="text-[#555555] dark:text-[#B5B5B5]">{tch?.fullName}</span>
                  <span className="font-mono font-bold tabular-nums text-[#E50914]">{avg}%</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Grades Table */}
        <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555] dark:text-[#A3A3A3]">
                <tr>
                  <th className="py-3 px-4">{t.common.subject}</th>
                  <th className="py-3 px-4">{t.common.date}</th>
                  <th className="py-3 px-4">{t.common.status}</th>
                  <th className="py-3 px-4">{t.common.note}</th>
                  <th className="py-3 px-4 text-right">{t.common.score}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                {filteredGrades.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#777777]">
                      {t.common.noData}
                    </td>
                  </tr>
                ) : (
                  filteredGrades.map((gr) => {
                    const subj = getSubject(gr.subjectId);
                    return (
                      <tr key={gr.id} className="hover:bg-[#F7F7F7]/60 dark:hover:bg-[#202020]">
                        <td className="py-3 px-4 font-semibold text-[#101010] dark:text-white">
                          {subj?.name[lang]}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#777777]">
                          {gr.date}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#555555] dark:text-[#B5B5B5]">
                          {t.dashboard.assessmentTypes[gr.assessmentType]}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#555555] dark:text-[#B5B5B5]">
                          {gr.comment[lang]}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#101010] dark:text-white">
                          {gr.score}/100 ({gr.grade5})
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'homework') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.navItems.homework}
          </h2>
          <div className="inline-flex items-center p-1 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
            {(['all', 'pending', 'submitted', 'graded'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setHwFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer transition-colors ${
                  hwFilter === st
                    ? 'bg-[#101010] text-white dark:bg-[#E50914]'
                    : 'text-[#666666] dark:text-[#A3A3A3]'
                }`}
              >
                {st === 'all' ? t.common.all : t.dashboard.homeworkStatus[st]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredHomework.length === 0 ? (
            <div className="p-8 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] text-center text-sm text-[#777777]">
              {t.common.noData}
            </div>
          ) : (
            filteredHomework.map((hw) => {
              const subj = getSubject(hw.subjectId);
              const tch = getTeacher(hw.teacherId);
              return (
                <div
                  key={hw.id}
                  className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#777777] dark:text-[#999999]">
                      <span className="font-semibold text-[#E50914]">{subj?.name[lang]}</span>
                      <span>·</span>
                      <span>{tch?.fullName}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">{hw.dueDate}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
                      {hw.title[lang]}
                    </h3>
                    <p className="text-xs text-[#555555] dark:text-[#B5B5B5]">
                      {hw.description[lang]}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-semibold ${
                        hw.status === 'graded'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : hw.status === 'submitted'
                            ? 'text-[#101010] dark:text-white'
                            : 'text-[#E50914]'
                      }`}
                    >
                      {t.dashboard.homeworkStatus[hw.status]}
                      {hw.earnedScore !== undefined ? ` (${hw.earnedScore}/${hw.maxScore})` : ''}
                    </span>
                    {hw.status !== 'graded' && (
                      <button
                        type="button"
                        onClick={() => {
                          toggleHomeworkStatus(hw.id);
                          pushToast('success', hw.title[lang], t.dashboard.sections.submittedDone);
                        }}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          hw.status === 'pending'
                            ? 'bg-[#E50914] hover:bg-[#B80710] text-white'
                            : 'border border-[#EAEAEA] dark:border-[#2A2A2A] text-[#555555] dark:text-[#B5B5B5]'
                        }`}
                      >
                        {hw.status === 'pending'
                          ? t.dashboard.sections.markSubmitted
                          : t.dashboard.sections.submittedDone}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'exams') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.kpi.upcomingExams}
          </h2>
          {classExams.map((ex) => {
            const subj = getSubject(ex.subjectId);
            return (
              <div
                key={ex.id}
                className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-[#777777] dark:text-[#999999]">
                  <span className="font-semibold text-[#E50914]">{subj?.name[lang]}</span>
                  <span className="font-mono tabular-nums">
                    {ex.date} · {ex.time}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
                  {ex.title[lang]}
                </h3>
                <div className="flex items-center gap-4 text-xs text-[#555555] dark:text-[#B5B5B5] pt-1">
                  <span>
                    {t.common.room}: <strong className="font-mono">{ex.room}</strong>
                  </span>
                  <span className="tabular-nums">
                    {ex.durationMinutes} {t.common.minutes}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="lg:col-span-5">
          <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white mb-4">
              {t.dashboard.sections.schoolCalendar}
            </h3>
            <InteractiveCalendar markers={calendarMarkers} />
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'announcements') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.landing.newsTitle}
          </h2>
          {announcements.map((an) => (
            <article
              key={an.id}
              className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] space-y-2"
            >
              <div className="flex items-center gap-2 text-xs text-[#777777] dark:text-[#999999]">
                <span className="font-semibold text-[#E50914]">
                  {t.dashboard.categories[an.category]}
                </span>
                <span>·</span>
                <span className="tabular-nums">{an.date}</span>
                <span>·</span>
                <span>{an.author}</span>
              </div>
              <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
                {an.title[lang]}
              </h3>
              <p className="text-sm text-[#555555] dark:text-[#B5B5B5] leading-relaxed">
                {an.body[lang]}
              </p>
            </article>
          ))}
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.sections.teacherDirectory}
          </h2>
          <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
            {teachers.map((tch) => {
              const subj = getSubject(tch.subjectId);
              return (
                <div key={tch.id} className="p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-[#101010] dark:text-white">
                      {tch.fullName}
                    </span>
                    <span className="text-xs font-medium text-[#E50914]">{subj?.name[lang]}</span>
                  </div>
                  <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                    {tch.qualification[lang]}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#555555] dark:text-[#B5B5B5]">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {tch.email}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Phone className="w-3 h-3" /> {tch.phone}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Default: Overview
  const todaySlots = classTimetable
    .filter((s) => s.dayIndex === 6)
    .sort((a, b) => a.period - b.period);

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Profile Card */}
      <div className="p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ImageWithFallback
            src={currentUser?.avatar || studentRecord?.avatar}
            alt={currentUser?.fullName || 'Student'}
            className="w-14 h-14 rounded-lg object-cover border border-[#EAEAEA] dark:border-[#2A2A2A] shrink-0"
          />
          <div>
            <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
              {t.dashboard.academicYear}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.welcome}, {currentUser?.fullName}
            </h1>
            <p className="text-xs text-[#555555] dark:text-[#B5B5B5] mt-0.5">
              {t.common.class}: <strong className="text-[#101010] dark:text-white">{studentClass?.name}</strong> · ID:{' '}
              <span className="font-mono">{studentRecord?.studentCode}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('homework')}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
          >
            {t.dashboard.navItems.homework} ({pendingHwCount})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('timetable')}
            className="px-4 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] text-[#202020] dark:text-white hover:bg-[#F7F7F7] dark:hover:bg-[#242424] cursor-pointer"
          >
            {t.dashboard.navItems.timetable}
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777] dark:text-[#A3A3A3]">
            <span>{t.dashboard.kpi.gpa}</span>
            <GraduationCap className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {studentRecord?.gpa.toFixed(2)} / 5.00
          </div>
        </div>

        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777] dark:text-[#A3A3A3]">
            <span>{t.dashboard.kpi.attendance}</span>
            <Users className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {studentRecord?.attendanceRate}%
          </div>
        </div>

        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777] dark:text-[#A3A3A3]">
            <span>{t.dashboard.kpi.pendingHomework}</span>
            <CheckSquare className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {pendingHwCount}
          </div>
        </div>

        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777] dark:text-[#A3A3A3]">
            <span>{t.dashboard.kpi.upcomingExams}</span>
            <Calendar className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {classExams.length}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <h3 className="font-display text-base font-bold text-[#101010] dark:text-white mb-4">
            {t.dashboard.sections.performanceChart}
          </h3>
          <PerformanceLineChart
            data={lineData}
            primaryLabel={currentUser?.fullName || t.common.student}
            secondaryLabel={t.dashboard.kpi.schoolGpa}
          />
        </div>

        <div className="lg:col-span-5 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <h3 className="font-display text-base font-bold text-[#101010] dark:text-white mb-4">
            {t.dashboard.sections.attendanceChart}
          </h3>
          <AttendanceDonutChart
            present={attCounts.present}
            late={attCounts.late}
            absent={attCounts.absent}
            excused={attCounts.excused}
            labels={t.dashboard.attendanceStatus}
          />
        </div>
      </div>

      {/* Timetable + Homework + Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.todayTimetable}
            </h3>
            <Clock className="w-4 h-4 text-[#777777]" />
          </div>
          <div className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
            {todaySlots.map((slot) => {
              const subj = getSubject(slot.subjectId);
              const tch = getTeacher(slot.teacherId);
              return (
                <div key={slot.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#101010] dark:text-white">
                      {subj?.name[lang]}
                    </p>
                    <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
                      {tch?.fullName} · {t.common.room} {slot.room}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#555555] dark:text-[#CCCCCC] shrink-0">
                    {slot.startTime}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.upcomingDeadlines}
            </h3>
            <BookOpen className="w-4 h-4 text-[#777777]" />
          </div>
          <div className="space-y-3">
            {classHomework.slice(0, 3).map((hw) => {
              const subj = getSubject(hw.subjectId);
              return (
                <div
                  key={hw.id}
                  className="p-3 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#E50914] truncate">
                      {subj?.name[lang]}
                    </p>
                    <p className="text-xs font-medium text-[#101010] dark:text-white truncate">
                      {hw.title[lang]}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-[#777777]">
                      {hw.dueDate}
                    </p>
                  </div>
                  {hw.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        toggleHomeworkStatus(hw.id);
                        pushToast('success', hw.title[lang], t.dashboard.sections.submittedDone);
                      }}
                      className="px-2.5 py-1.5 text-[11px] font-semibold rounded bg-[#E50914] text-white shrink-0 cursor-pointer"
                    >
                      {t.dashboard.sections.markSubmitted}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.recentActivities}
            </h3>
            <FileText className="w-4 h-4 text-[#777777]" />
          </div>
          <ul className="space-y-3">
            {activities.slice(0, 4).map((act) => (
              <li
                key={act.id}
                className="text-xs pb-3 border-b border-[#EAEAEA] dark:border-[#2A2A2A] last:border-0 last:pb-0"
              >
                <p className="text-[#202020] dark:text-[#E5E5E5] leading-snug">
                  {act.description[lang]}
                </p>
                <span className="block mt-1 font-mono text-[11px] text-[#777777]">
                  {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
