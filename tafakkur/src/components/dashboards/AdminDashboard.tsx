import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  GraduationCap,
  Plus,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MONTHLY_GPA_SERIES } from '../../data/mockData';
import { PerformanceLineChart, SubjectBarChart } from '../Charts';
import { ConfirmDialog, Modal } from '../CommonUI';

interface Props {
  activeTab: string;
  searchQuery: string;
}

export const AdminDashboard: React.FC<Props> = ({ activeTab, searchQuery }) => {
  const {
    lang,
    t,
    classes,
    subjects,
    students,
    teachers,
    announcements,
    events,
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
    pushToast,
  } = useApp();

  const [classFilter, setClassFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'gpa'>('name');

  // Modals
  const [studentModal, setStudentModal] = useState(false);
  const [teacherModal, setTeacherModal] = useState(false);
  const [classModal, setClassModal] = useState(false);
  const [subjectModal, setSubjectModal] = useState(false);
  const [newsModal, setNewsModal] = useState(false);
  const [eventModal, setEventModal] = useState(false);

  // Confirm Dialog
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    onConfirm: () => void;
  }>({ open: false, onConfirm: () => {} });

  // Form States
  const [stName, setStName] = useState('');
  const [stClass, setStClass] = useState(classes[0]?.id || 'c-10a');
  const [stParent, setStParent] = useState('');
  const [stPhone, setStPhone] = useState('+998 90 ');

  const [tchName, setTchName] = useState('');
  const [tchSubject, setTchSubject] = useState(subjects[0]?.id || 's-math');
  const [tchExp, setTchExp] = useState('8');
  const [tchPhone, setTchPhone] = useState('+998 90 ');

  const [clsName, setClsName] = useState('');
  const [clsRoom, setClsRoom] = useState('');

  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subHours, setSubHours] = useState('4');

  const [anTitle, setAnTitle] = useState('');
  const [anBody, setAnBody] = useState('');
  const [anCat, setAnCat] = useState<'academic' | 'olympiad' | 'campus'>('academic');

  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('2026-12-20');
  const [evTime, setEvTime] = useState('10:00');
  const [evLoc, setEvLoc] = useState('');

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students
      .filter((s) => {
        const matchesClass = classFilter === 'all' || s.classId === classFilter;
        const matchesQuery =
          !q ||
          s.fullName.toLowerCase().includes(q) ||
          s.studentCode.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q);
        return matchesClass && matchesQuery;
      })
      .sort((a, b) =>
        sortBy === 'gpa' ? b.gpa - a.gpa : a.fullName.localeCompare(b.fullName)
      );
  }, [students, classFilter, sortBy, searchQuery]);

  const filteredTeachers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return teachers.filter(
      (tc) =>
        !q ||
        tc.fullName.toLowerCase().includes(q) ||
        tc.employeeCode.toLowerCase().includes(q)
    );
  }, [teachers, searchQuery]);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stName.trim()) return;
    addStudent({
      studentCode: `STD-2026-${Math.floor(100 + Math.random() * 899)}`,
      fullName: stName.trim(),
      classId: stClass,
      gpa: 4.5,
      attendanceRate: 96.0,
      parentName: stParent.trim() || 'Ota-ona',
      parentPhone: stPhone.trim(),
      email: `${stName.trim().toLowerCase().replace(/\s+/g, '.')}@tafakkur.uz`,
      status: 'active',
    });
    setStName('');
    setStParent('');
    setStudentModal(false);
    pushToast('success', t.dashboard.sections.addStudent, stName);
  };

  const handleAddTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tchName.trim()) return;
    addTeacher({
      employeeCode: `TCH-0${Math.floor(200 + Math.random() * 799)}`,
      fullName: tchName.trim(),
      subjectId: tchSubject,
      assignedClassIds: [classes[0]?.id || 'c-10a'],
      experienceYears: Number(tchExp) || 5,
      qualification: { uz: 'Oliy toifa', en: 'Certified Educator', ru: 'Высшая категория' },
      email: `${tchName.trim().toLowerCase().replace(/\s+/g, '.')}@tafakkur.uz`,
      phone: tchPhone.trim(),
    });
    setTchName('');
    setTeacherModal(false);
    pushToast('success', t.dashboard.sections.addTeacher, tchName);
  };

  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clsName.trim()) return;
    addClassGroup({
      name: clsName.trim(),
      gradeLevel: parseInt(clsName, 10) || 10,
      homeroomTeacherId: teachers[0]?.id || 't-1',
      room: clsRoom.trim() || '201',
      studentCount: 24,
      averageGpa: 4.55,
      attendanceRate: 95.8,
    });
    setClsName('');
    setClsRoom('');
    setClassModal(false);
    pushToast('success', t.dashboard.sections.addClass, clsName);
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim()) return;
    addSubject({
      code: subCode.trim().toUpperCase() || 'SUB-10',
      name: { uz: subName, en: subName, ru: subName },
      teacherId: teachers[0]?.id || 't-1',
      hoursPerWeek: Number(subHours) || 3,
      department: { uz: 'Akademik bo‘lim', en: 'Academic Dept', ru: 'Учебный отдел' },
    });
    setSubName('');
    setSubCode('');
    setSubjectModal(false);
    pushToast('success', t.dashboard.sections.addSubject, subName);
  };

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!anTitle.trim()) return;
    addAnnouncement({
      title: { uz: anTitle, en: anTitle, ru: anTitle },
      excerpt: { uz: anBody.slice(0, 90), en: anBody.slice(0, 90), ru: anBody.slice(0, 90) },
      body: { uz: anBody || anTitle, en: anBody || anTitle, ru: anBody || anTitle },
      category: anCat,
      date: '2026-11-28',
      author: 'Jamshidbek Tursunov',
      audience: 'all',
    });
    setAnTitle('');
    setAnBody('');
    setNewsModal(false);
    pushToast('success', t.dashboard.sections.addAnnouncement, anTitle);
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    addEvent({
      title: { uz: evTitle, en: evTitle, ru: evTitle },
      description: { uz: evTitle, en: evTitle, ru: evTitle },
      date: evDate,
      time: evTime,
      location: { uz: evLoc || 'Asosiy zal', en: evLoc || 'Main Hall', ru: evLoc || 'Главный зал' },
      category: 'campus',
    });
    setEvTitle('');
    setEvLoc('');
    setEventModal(false);
    pushToast('success', t.dashboard.sections.addEvent, evTitle);
  };

  if (activeTab === 'students') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.navItems.students}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 text-xs font-medium rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]"
            >
              <option value="all">{t.common.all}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'gpa')}
              className="px-3 py-2 text-xs font-medium rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]"
            >
              <option value="name">{t.common.student}</option>
              <option value="gpa">GPA</option>
            </select>
            <button
              type="button"
              onClick={() => setStudentModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.sections.addStudent}</span>
            </button>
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
                  <th className="py-3 px-4">{t.common.parentName}</th>
                  <th className="py-3 px-4 text-right">GPA</th>
                  <th className="py-3 px-4 text-right">{t.common.attendance}</th>
                  <th className="py-3 px-4 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                {filteredStudents.map((stu) => {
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
                      <td className="py-3 px-4 text-xs text-[#555555] dark:text-[#B5B5B5]">
                        {stu.parentName}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-bold">
                        {stu.gpa.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {stu.attendanceRate}%
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              open: true,
                              onConfirm: () => {
                                deleteStudent(stu.id);
                                pushToast('info', t.common.delete, stu.fullName);
                              },
                            })
                          }
                          aria-label={t.common.delete}
                          className="p-1.5 text-[#777777] hover:text-[#E50914] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <Modal
          open={studentModal}
          onClose={() => setStudentModal(false)}
          title={t.dashboard.sections.addStudent}
        >
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.auth.fullNameLabel}</label>
              <input
                type="text"
                required
                value={stName}
                onChange={(e) => setStName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.class}</label>
                <select
                  value={stClass}
                  onChange={(e) => setStClass(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.landing.formPhone}</label>
                <input
                  type="text"
                  value={stPhone}
                  onChange={(e) => setStPhone(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.common.parentName}</label>
              <input
                type="text"
                value={stParent}
                onChange={(e) => setStParent(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStudentModal(false)}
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
        <ConfirmDialog
          open={confirmState.open}
          onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
          onConfirm={confirmState.onConfirm}
        />
      </div>
    );
  }

  if (activeTab === 'teachers') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
            {t.dashboard.navItems.teachers}
          </h2>
          <button
            type="button"
            onClick={() => setTeacherModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] hover:bg-[#B80710] text-white cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.dashboard.sections.addTeacher}</span>
          </button>
        </div>

        <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555] dark:text-[#A3A3A3]">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">{t.common.teacher}</th>
                  <th className="py-3 px-4">{t.common.subject}</th>
                  <th className="py-3 px-4">{t.common.experience}</th>
                  <th className="py-3 px-4">{t.landing.contactPhoneLabel}</th>
                  <th className="py-3 px-4 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                {filteredTeachers.map((tch) => {
                  const subj = subjects.find((s) => s.id === tch.subjectId);
                  return (
                    <tr key={tch.id}>
                      <td className="py-3 px-4 font-mono text-xs text-[#777777]">
                        {tch.employeeCode}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#101010] dark:text-white">
                        {tch.fullName}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#E50914] font-semibold">
                        {subj?.name[lang]}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">
                        {tch.experienceYears} {t.common.years}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums text-[#555555] dark:text-[#B5B5B5]">
                        {tch.phone}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmState({
                              open: true,
                              onConfirm: () => {
                                deleteTeacher(tch.id);
                                pushToast('info', t.common.delete, tch.fullName);
                              },
                            })
                          }
                          aria-label={t.common.delete}
                          className="p-1.5 text-[#777777] hover:text-[#E50914] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <Modal
          open={teacherModal}
          onClose={() => setTeacherModal(false)}
          title={t.dashboard.sections.addTeacher}
        >
          <form onSubmit={handleAddTeacher} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">{t.auth.fullNameLabel}</label>
              <input
                type="text"
                required
                value={tchName}
                onChange={(e) => setTchName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.subject}</label>
                <select
                  value={tchSubject}
                  onChange={(e) => setTchSubject(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{t.common.experience} ({t.common.years})</label>
                <input
                  type="number"
                  value={tchExp}
                  onChange={(e) => setTchExp(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">{t.landing.formPhone}</label>
              <input
                type="text"
                value={tchPhone}
                onChange={(e) => setTchPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTeacherModal(false)}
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
        <ConfirmDialog
          open={confirmState.open}
          onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
          onConfirm={confirmState.onConfirm}
        />
      </div>
    );
  }

  if (activeTab === 'subjects') {
    return (
      <div className="space-y-8">
        {/* Classes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.kpi.totalClasses}
            </h2>
            <button
              type="button"
              onClick={() => setClassModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.sections.addClass}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex items-start justify-between"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                    {cls.name}
                  </h3>
                  <p className="text-xs text-[#777777] mt-1">
                    {t.common.room}: {cls.room} · {cls.studentCount} {t.common.student.toLowerCase()}
                  </p>
                  <p className="text-xs font-mono mt-2 text-[#E50914] font-semibold">
                    GPA {cls.averageGpa.toFixed(2)} · {cls.attendanceRate}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      open: true,
                      onConfirm: () => deleteClassGroup(cls.id),
                    })
                  }
                  className="p-1 text-[#777777] hover:text-[#E50914] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Subjects */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.navItems.subjects}
            </h2>
            <button
              type="button"
              onClick={() => setSubjectModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md bg-[#101010] dark:bg-white text-white dark:text-[#101010] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.sections.addSubject}</span>
            </button>
          </div>

          <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555]">
                  <tr>
                    <th className="py-3 px-4">{t.common.code}</th>
                    <th className="py-3 px-4">{t.common.subject}</th>
                    <th className="py-3 px-4">{t.common.department}</th>
                    <th className="py-3 px-4 text-right">{t.common.hoursWeek}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                  {subjects.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 px-4 font-mono text-xs text-[#E50914]">{s.code}</td>
                      <td className="py-3 px-4 font-semibold text-[#101010] dark:text-white">
                        {s.name[lang]}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#777777]">{s.department[lang]}</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {s.hoursPerWeek}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <Modal
          open={classModal}
          onClose={() => setClassModal(false)}
          title={t.dashboard.sections.addClass}
        >
          <form onSubmit={handleAddClass} className="space-y-4">
            <input
              type="text"
              required
              placeholder="11-B"
              value={clsName}
              onChange={(e) => setClsName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <input
              type="text"
              placeholder={t.common.room}
              value={clsRoom}
              onChange={(e) => setClsRoom(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setClassModal(false)}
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

        <Modal
          open={subjectModal}
          onClose={() => setSubjectModal(false)}
          title={t.dashboard.sections.addSubject}
        >
          <form onSubmit={handleAddSubject} className="space-y-4">
            <input
              type="text"
              required
              placeholder={t.common.subject}
              value={subName}
              onChange={(e) => setSubName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="BIO-10"
                value={subCode}
                onChange={(e) => setSubCode(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
              <input
                type="number"
                value={subHours}
                onChange={(e) => setSubHours(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSubjectModal(false)}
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
        <ConfirmDialog
          open={confirmState.open}
          onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
          onConfirm={confirmState.onConfirm}
        />
      </div>
    );
  }

  if (activeTab === 'events') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                {t.landing.newsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setNewsModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.dashboard.sections.addAnnouncement}</span>
              </button>
            </div>
            {announcements.map((an) => (
              <div
                key={an.id}
                className="p-4 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] font-semibold text-[#E50914]">
                    {t.dashboard.categories[an.category]} · {an.date}
                  </span>
                  <h3 className="text-sm font-bold text-[#101010] dark:text-white mt-0.5">
                    {an.title[lang]}
                  </h3>
                  <p className="text-xs text-[#666666] dark:text-[#A3A3A3] mt-1">
                    {an.excerpt[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      open: true,
                      onConfirm: () => deleteAnnouncement(an.id),
                    })
                  }
                  className="p-1 text-[#777777] hover:text-[#E50914] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#101010] dark:text-white">
                {t.landing.upcomingEventsTitle}
              </h2>
              <button
                type="button"
                onClick={() => setEventModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#101010] dark:bg-white text-white dark:text-[#101010] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.dashboard.sections.addEvent}</span>
              </button>
            </div>
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex items-start justify-between gap-3"
              >
                <div>
                  <span className="font-mono text-[11px] text-[#E50914] font-semibold">
                    {ev.date} · {ev.time}
                  </span>
                  <h3 className="text-sm font-bold text-[#101010] dark:text-white mt-0.5">
                    {ev.title[lang]}
                  </h3>
                  <p className="text-xs text-[#666666] dark:text-[#A3A3A3] mt-1">
                    {ev.location[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({
                      open: true,
                      onConfirm: () => deleteEvent(ev.id),
                    })
                  }
                  className="p-1 text-[#777777] hover:text-[#E50914] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <Modal
          open={newsModal}
          onClose={() => setNewsModal(false)}
          title={t.dashboard.sections.addAnnouncement}
        >
          <form onSubmit={handleAddAnnouncement} className="space-y-4">
            <select
              value={anCat}
              onChange={(e) => setAnCat(e.target.value as typeof anCat)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            >
              <option value="academic">{t.dashboard.categories.academic}</option>
              <option value="olympiad">{t.dashboard.categories.olympiad}</option>
              <option value="campus">{t.dashboard.categories.campus}</option>
            </select>
            <input
              type="text"
              required
              placeholder={t.common.title}
              value={anTitle}
              onChange={(e) => setAnTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <textarea
              rows={3}
              placeholder={t.common.description}
              value={anBody}
              onChange={(e) => setAnBody(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewsModal(false)}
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

        <Modal
          open={eventModal}
          onClose={() => setEventModal(false)}
          title={t.dashboard.sections.addEvent}
        >
          <form onSubmit={handleAddEvent} className="space-y-4">
            <input
              type="text"
              required
              placeholder={t.common.title}
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
              <input
                type="time"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
              />
            </div>
            <input
              type="text"
              placeholder={t.common.location}
              value={evLoc}
              onChange={(e) => setEvLoc(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEventModal(false)}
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

        <ConfirmDialog
          open={confirmState.open}
          onClose={() => setConfirmState((s) => ({ ...s, open: false }))}
          onConfirm={confirmState.onConfirm}
        />
      </div>
    );
  }

  // Overview
  const totalEnrolled = classes.reduce((acc, c) => acc + c.studentCount, 0);
  const avgAttendance = (
    classes.reduce((acc, c) => acc + c.attendanceRate, 0) / Math.max(1, classes.length)
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.totalStudents}</span>
            <Users className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {totalEnrolled}
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.totalTeachers}</span>
            <UserCheck className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {teachers.length}
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.totalClasses}</span>
            <Building2 className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {classes.length}
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.schoolAttendance}</span>
            <GraduationCap className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {avgAttendance}%
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <h3 className="font-display text-base font-bold text-[#101010] dark:text-white mb-4">
            {t.dashboard.sections.performanceChart}
          </h3>
          <PerformanceLineChart
            data={MONTHLY_GPA_SERIES.map((pt) => ({
              label: t.dashboard.months[pt.monthIdx].slice(0, 3),
              value: pt.schoolGpa,
            }))}
            primaryLabel={t.dashboard.kpi.schoolGpa}
          />
        </div>

        <div className="lg:col-span-5 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.kpi.schoolAttendance}
            </h3>
            <BookOpen className="w-4 h-4 text-[#777777]" />
          </div>
          <SubjectBarChart
            items={classes.map((c) => ({
              label: `${c.name} (${c.studentCount})`,
              value: c.attendanceRate,
            }))}
          />
        </div>
      </div>
    </div>
  );
};
