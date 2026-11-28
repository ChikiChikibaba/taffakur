import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  ClipboardCheck,
  GraduationCap,
  Plus,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord } from '../../types';
import { SubjectBarChart } from '../Charts';
import { ImageWithFallback, InteractiveCalendar, Modal } from '../CommonUI';

interface Props {
  activeTab: string;
  searchQuery: string;
  onNavigate: (tab: string) => void;
}

export const TeacherDashboard: React.FC<Props> = ({ activeTab, searchQuery, onNavigate }) => {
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
    saveClassAttendance,
    updateGradeScore,
    addGrade,
    addHomework,
    addExam,
    pushToast,
  } = useApp();

  const teacherRecord =
    teachers.find((tc) => tc.fullName === currentUser?.fullName) || teachers[0];
  const assignedClasses = classes.filter((c) =>
    teacherRecord?.assignedClassIds.includes(c.id)
  );
  const mySubject = subjects.find((s) => s.id === teacherRecord?.subjectId) || subjects[0];

  const [selectedClassId, setSelectedClassId] = useState(assignedClasses[0]?.id || 'c-10a');
  const [attDate, setAttDate] = useState('2026-11-28');
  const [attDraft, setAttDraft] = useState<Record<string, AttendanceRecord['status']>>({});

  // Modals
  const [hwModalOpen, setHwModalOpen] = useState(false);
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [gradeModalOpen, setGradeModalOpen] = useState(false);

  // Homework Form
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDue, setHwDue] = useState('2026-12-03');
  const [hwClassId, setHwClassId] = useState(assignedClasses[0]?.id || 'c-10a');

  // Exam Form
  const [exTitle, setExTitle] = useState('');
  const [exDate, setExDate] = useState('2026-12-10');
  const [exTime, setExTime] = useState('09:00');
  const [exRoom, setExRoom] = useState('304');

  // Grade Form
  const [grStudentId, setGrStudentId] = useState(students[0]?.id || 'st-1');
  const [grScore, setGrScore] = useState('92');
  const [grType, setGrType] = useState<'quiz' | 'midterm' | 'lab' | 'oral' | 'final'>('quiz');
  const [grComment, setGrComment] = useState('');

  const myStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const inAssigned = assignedClasses.some((c) => c.id === s.classId);
      const matchesQuery =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q);
      return inAssigned && matchesQuery;
    });
  }, [students, assignedClasses, searchQuery]);

  const classStudents = useMemo(
    () => students.filter((s) => s.classId === selectedClassId),
    [students, selectedClassId]
  );

  const getAttendanceStatus = (studentId: string): AttendanceRecord['status'] => {
    if (attDraft[studentId]) return attDraft[studentId];
    const existing = attendance.find(
      (a) => a.studentId === studentId && a.classId === selectedClassId && a.date === attDate
    );
    return existing?.status || 'present';
  };

  const handleSaveAttendance = () => {
    const payload: Record<string, AttendanceRecord['status']> = {};
    classStudents.forEach((s) => {
      payload[s.id] = getAttendanceStatus(s.id);
    });
    saveClassAttendance(selectedClassId, attDate, payload);
    pushToast('success', t.dashboard.sections.attendanceSaved);
  };

  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    addHomework({
      classId: hwClassId,
      subjectId: mySubject.id,
      teacherId: teacherRecord.id,
      title: { uz: hwTitle, en: hwTitle, ru: hwTitle },
      description: {
        uz: hwDesc || hwTitle,
        en: hwDesc || hwTitle,
        ru: hwDesc || hwTitle,
      },
      dueDate: hwDue,
      status: 'pending',
      maxScore: 100,
    });
    setHwTitle('');
    setHwDesc('');
    setHwModalOpen(false);
    pushToast('success', t.dashboard.sections.createHomework, hwTitle);
  };

  const handleScheduleExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exTitle.trim()) return;
    addExam({
      classId: selectedClassId,
      subjectId: mySubject.id,
      title: { uz: exTitle, en: exTitle, ru: exTitle },
      date: exDate,
      time: exTime,
      room: exRoom,
      durationMinutes: 60,
      format: 'written',
    });
    setExTitle('');
    setExamModalOpen(false);
    pushToast('success', t.dashboard.sections.scheduleExam, exTitle);
  };

  const handleAddGrade = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Math.max(0, Math.min(100, Number(grScore) || 0));
    const grade5: 5 | 4 | 3 | 2 = numeric >= 86 ? 5 : numeric >= 71 ? 4 : numeric >= 56 ? 3 : 2;
    const stu = students.find((s) => s.id === grStudentId);
    addGrade({
      studentId: grStudentId,
      subjectId: mySubject.id,
      classId: stu?.classId || selectedClassId,
      score: numeric,
      grade5,
      date: '2026-11-28',
      assessmentType: grType,
      comment: {
        uz: grComment || 'Darsdagi faollik uchun',
        en: grComment || 'Class assessment score',
        ru: grComment || 'Оценка за работу на уроке',
      },
    });
    setGrComment('');
    setGradeModalOpen(false);
    pushToast('success', t.dashboard.sections.addGrade, `${stu?.fullName}: ${numeric}`);
  };

  const myGrades = useMemo(
    () => grades.filter((g) => g.subjectId === mySubject.id),
    [grades, mySubject.id]
  );

  const myHomework = useMemo(
    () => homework.filter((h) => h.teacherId === teacherRecord.id || h.subjectId === mySubject.id),
    [homework, teacherRecord.id, mySubject.id]
  );

  if (activeTab === 'classes') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.navItems.classes}
          </h2>
          <div className="flex gap-2">
            {assignedClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => setSelectedClassId(cls.id)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  selectedClassId === cls.id
                    ? 'bg-[#E50914] text-white'
                    : 'border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]'
                }`}
              >
                {cls.name}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555] dark:text-[#A3A3A3]">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">{t.common.student}</th>
                  <th className="py-3 px-4">{t.common.class}</th>
                  <th className="py-3 px-4 text-right">GPA</th>
                  <th className="py-3 px-4 text-right">{t.common.attendance}</th>
                  <th className="py-3 px-4 text-right">{t.common.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                {myStudents.map((stu) => {
                  const cls = classes.find((c) => c.id === stu.classId);
                  return (
                    <tr key={stu.id} className="hover:bg-[#F7F7F7]/60 dark:hover:bg-[#202020]">
                      <td className="py-3 px-4 font-mono text-xs text-[#777777]">
                        {stu.studentCode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#101010] dark:text-white">
                        {stu.fullName}
                      </td>
                      <td className="py-3 px-4 text-xs">{cls?.name}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold">
                        {stu.gpa.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {stu.attendanceRate}%
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-semibold text-[#E50914]">
                        {t.dashboard.studentStatus[stu.status]}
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

  if (activeTab === 'attendance') {
    const statuses: AttendanceRecord['status'][] = ['present', 'late', 'absent', 'excused'];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.attendanceRegister}
            </h2>
            <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
              {mySubject.name[lang]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]"
            >
              {assignedClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={attDate}
              onChange={(e) => setAttDate(e.target.value)}
              className="px-3 py-2 text-xs font-mono rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]"
            />
            <button
              type="button"
              onClick={handleSaveAttendance}
              className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
            >
              {t.dashboard.sections.saveAttendance}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
          {classStudents.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#777777]">{t.common.noData}</div>
          ) : (
            classStudents.map((stu) => {
              const current = getAttendanceStatus(stu.id);
              return (
                <div
                  key={stu.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#101010] dark:text-white">
                      {stu.fullName}
                    </p>
                    <p className="text-xs font-mono text-[#777777]">{stu.studentCode}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {statuses.map((st) => {
                      const active = current === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            setAttDraft((prev) => ({ ...prev, [stu.id]: st }))
                          }
                          className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                            active
                              ? st === 'absent'
                                ? 'bg-[#E50914] text-white'
                                : st === 'late'
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-[#101010] dark:bg-white text-white dark:text-[#101010]'
                              : 'border border-[#EAEAEA] dark:border-[#2A2A2A] text-[#666666] dark:text-[#A3A3A3]'
                          }`}
                        >
                          {t.dashboard.attendanceStatus[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'gradebook') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.navItems.gradebook}
            </h2>
            <p className="text-xs text-[#777777]">{mySubject.name[lang]}</p>
          </div>
          <button
            type="button"
            onClick={() => setGradeModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.dashboard.sections.addGrade}</span>
          </button>
        </div>

        <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555] dark:text-[#A3A3A3]">
                <tr>
                  <th className="py-3 px-4">{t.common.student}</th>
                  <th className="py-3 px-4">{t.common.date}</th>
                  <th className="py-3 px-4">{t.common.status}</th>
                  <th className="py-3 px-4 text-right">{t.common.score} (0–100)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                {myGrades.map((gr) => {
                  const stu = students.find((s) => s.id === gr.studentId);
                  return (
                    <tr key={gr.id}>
                      <td className="py-3 px-4 font-semibold text-[#101010] dark:text-white">
                        {stu?.fullName}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#777777]">{gr.date}</td>
                      <td className="py-3 px-4 text-xs text-[#555555] dark:text-[#B5B5B5]">
                        {t.dashboard.assessmentTypes[gr.assessmentType]}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={gr.score}
                          onChange={(e) => updateGradeScore(gr.id, Number(e.target.value))}
                          className="w-20 px-2 py-1 text-right font-mono text-xs font-bold rounded border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010] tabular-nums"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <Modal
          open={gradeModalOpen}
          onClose={() => setGradeModalOpen(false)}
          title={t.dashboard.sections.addGrade}
        >
          <form onSubmit={handleAddGrade} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.common.student}</label>
              <select
                value={grStudentId}
                onChange={(e) => setGrStudentId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              >
                {myStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.score}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={grScore}
                  onChange={(e) => setGrScore(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.status}</label>
                <select
                  value={grType}
                  onChange={(e) => setGrType(e.target.value as typeof grType)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                >
                  {(['quiz', 'midterm', 'lab', 'oral', 'final'] as const).map((k) => (
                    <option key={k} value={k}>
                      {t.dashboard.assessmentTypes[k]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.common.note}</label>
              <input
                type="text"
                value={grComment}
                onChange={(e) => setGrComment(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setGradeModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </Modal>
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
          <button
            type="button"
            onClick={() => setHwModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.dashboard.sections.createHomework}</span>
          </button>
        </div>

        <div className="space-y-3">
          {myHomework.map((hw) => {
            const cls = classes.find((c) => c.id === hw.classId);
            return (
              <div
                key={hw.id}
                className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#777777] mb-1">
                    <span className="font-semibold text-[#E50914]">{cls?.name}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{hw.dueDate}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
                    {hw.title[lang]}
                  </h3>
                  <p className="text-xs text-[#555555] dark:text-[#B5B5B5] mt-1">
                    {hw.description[lang]}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#555555] dark:text-[#B5B5B5] shrink-0">
                  {t.dashboard.homeworkStatus[hw.status]}
                </span>
              </div>
            );
          })}
        </div>

        <Modal
          open={hwModalOpen}
          onClose={() => setHwModalOpen(false)}
          title={t.dashboard.sections.createHomework}
        >
          <form onSubmit={handleCreateHomework} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.class}</label>
                <select
                  value={hwClassId}
                  onChange={(e) => setHwClassId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                >
                  {assignedClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.date}</label>
                <input
                  type="date"
                  value={hwDue}
                  onChange={(e) => setHwDue(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.common.title}</label>
              <input
                type="text"
                required
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.common.description}</label>
              <textarea
                rows={3}
                value={hwDesc}
                onChange={(e) => setHwDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHwModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (activeTab === 'exams') {
    const markers = [
      ...exams.map((ex) => ({ date: ex.date, label: ex.title[lang], type: 'exam' as const })),
      ...events.map((ev) => ({ date: ev.date, label: ev.title[lang], type: 'event' as const })),
    ];
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.navItems.exams}
          </h2>
          <button
            type="button"
            onClick={() => setExamModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.dashboard.sections.scheduleExam}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {exams.map((ex) => {
              const cls = classes.find((c) => c.id === ex.classId);
              return (
                <div
                  key={ex.id}
                  className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]"
                >
                  <div className="flex items-center justify-between text-xs text-[#777777] mb-1">
                    <span className="font-semibold text-[#E50914]">{cls?.name}</span>
                    <span className="font-mono tabular-nums">
                      {ex.date} · {ex.time}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
                    {ex.title[lang]}
                  </h3>
                  <p className="text-xs text-[#555555] dark:text-[#B5B5B5] mt-1">
                    {t.common.room}: {ex.room} · {ex.durationMinutes} {t.common.minutes}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="lg:col-span-5 p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
            <InteractiveCalendar markers={markers} />
          </div>
        </div>

        <Modal
          open={examModalOpen}
          onClose={() => setExamModalOpen(false)}
          title={t.dashboard.sections.scheduleExam}
        >
          <form onSubmit={handleScheduleExam} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.common.title}</label>
              <input
                type="text"
                required
                value={exTitle}
                onChange={(e) => setExTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.date}</label>
                <input
                  type="date"
                  value={exDate}
                  onChange={(e) => setExDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.time}</label>
                <input
                  type="time"
                  value={exTime}
                  onChange={(e) => setExTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.room}</label>
                <input
                  type="text"
                  value={exRoom}
                  onChange={(e) => setExRoom(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExamModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Overview
  const teacherSlots = timetable.filter((sl) => sl.teacherId === teacherRecord.id && sl.dayIndex <= 2);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <ImageWithFallback
            src={currentUser?.avatar || teacherRecord?.avatar}
            alt={currentUser?.fullName || 'Teacher'}
            className="w-14 h-14 rounded-lg object-cover border border-[#EAEAEA] dark:border-[#2A2A2A] shrink-0"
          />
          <div>
            <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">{mySubject.name[lang]}</p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.welcome}, {currentUser?.fullName}
            </h1>
            <p className="text-xs text-[#555555] dark:text-[#B5B5B5] mt-0.5">
              {teacherRecord.qualification[lang]} · <span className="font-mono">{teacherRecord.employeeCode}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
          >
            {t.dashboard.navItems.attendance}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gradebook')}
            className="px-4 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] cursor-pointer"
          >
            {t.dashboard.navItems.gradebook}
          </button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.assignedClasses}</span>
            <BookOpen className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {assignedClasses.length}
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.totalStudents}</span>
            <Users className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {assignedClasses.reduce((sum, c) => sum + c.studentCount, 0)}
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.avgClassScore}</span>
            <GraduationCap className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            91.8%
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.homeworkActive}</span>
            <CheckSquare className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {myHomework.length}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.subjectPerformance}
            </h3>
            <ClipboardCheck className="w-4 h-4 text-[#777777]" />
          </div>
          <SubjectBarChart
            items={assignedClasses.map((c) => ({
              label: `${c.name} (${c.studentCount} ${t.common.student.toLowerCase()})`,
              value: Math.round((c.averageGpa / 5) * 100),
            }))}
          />
        </div>

        <div className="lg:col-span-6 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.todayTimetable}
            </h3>
            <Calendar className="w-4 h-4 text-[#777777]" />
          </div>
          <div className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
            {teacherSlots.slice(0, 5).map((sl) => {
              const cls = classes.find((c) => c.id === sl.classId);
              return (
                <div key={sl.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#101010] dark:text-white">
                      {cls?.name} · {mySubject.name[lang]}
                    </p>
                    <p className="text-xs text-[#777777]">
                      {t.common.room} {sl.room}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#E50914] font-semibold">
                    {sl.startTime} – {sl.endTime}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Announcements */}
      <div className="p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
        <h3 className="font-display text-base font-bold text-[#101010] dark:text-white mb-4">
          {t.landing.newsTitle}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {announcements.slice(0, 3).map((an) => (
            <div key={an.id} className="p-4 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414]">
              <span className="text-[11px] font-semibold text-[#E50914]">
                {t.dashboard.categories[an.category]} · {an.date}
              </span>
              <h4 className="mt-1 text-sm font-bold text-[#101010] dark:text-white">
                {an.title[lang]}
              </h4>
              <p className="mt-1 text-xs text-[#555555] dark:text-[#B5B5B5]">{an.excerpt[lang]}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
