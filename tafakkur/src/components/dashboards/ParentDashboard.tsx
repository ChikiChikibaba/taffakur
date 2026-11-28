import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckSquare,
  GraduationCap,
  Mail,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MONTHLY_GPA_SERIES } from '../../data/mockData';
import { AttendanceDonutChart, PerformanceLineChart } from '../Charts';
import { ImageWithFallback, Modal } from '../CommonUI';

interface Props {
  activeTab: string;
  searchQuery: string;
  onNavigate: (tab: string) => void;
}

export const ParentDashboard: React.FC<Props> = ({ activeTab, searchQuery, onNavigate }) => {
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
    announcements,
    events,
    pushToast,
  } = useApp();

  const childIds = currentUser?.studentIds || ['st-1', 'st-4'];
  const children = students.filter((s) => childIds.includes(s.id));
  const [selectedChildId, setSelectedChildId] = useState(children[0]?.id || 'st-1');
  const [msgModalTeacher, setMsgModalTeacher] = useState<string | null>(null);
  const [msgText, setMsgText] = useState('');

  const child = children.find((c) => c.id === selectedChildId) || children[0] || students[0];
  const childClass = classes.find((c) => c.id === child?.classId);

  const childGrades = useMemo(
    () => grades.filter((g) => g.studentId === child?.id),
    [grades, child?.id]
  );

  const childAttendance = useMemo(
    () => attendance.filter((a) => a.studentId === child?.id),
    [attendance, child?.id]
  );

  const childHomework = useMemo(
    () => homework.filter((h) => h.classId === child?.classId),
    [homework, child?.classId]
  );

  const childTimetable = useMemo(
    () => timetable.filter((slot) => slot.classId === child?.classId),
    [timetable, child?.classId]
  );

  const attCounts = useMemo(() => {
    const counts = { present: 0, late: 0, absent: 0, excused: 0 };
    childAttendance.forEach((a) => {
      counts[a.status] += 1;
    });
    return counts;
  }, [childAttendance]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    pushToast('success', msgModalTeacher || '', t.dashboard.sections.messageSent);
    setMsgText('');
    setMsgModalTeacher(null);
  };

  const ChildSelector = () => (
    <div className="p-4 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <ImageWithFallback
          src={child?.avatar}
          alt={child?.fullName || 'Student'}
          className="w-11 h-11 rounded-lg object-cover border border-[#EAEAEA] dark:border-[#2A2A2A]"
        />
        <div>
          <p className="text-xs text-[#777777] dark:text-[#A3A3A3]">
            {t.dashboard.sections.selectChild}
          </p>
          <p className="font-display text-base font-bold text-[#101010] dark:text-white">
            {child?.fullName} · {childClass?.name}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#121212]">
        {children.map((ch) => {
          const cls = classes.find((c) => c.id === ch.classId);
          const active = ch.id === child?.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setSelectedChildId(ch.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer transition-colors ${
                active
                  ? 'bg-[#E50914] text-white'
                  : 'text-[#666666] dark:text-[#A3A3A3] hover:text-[#101010] dark:hover:text-white'
              }`}
            >
              {ch.fullName} ({cls?.name})
            </button>
          );
        })}
      </div>
    </div>
  );

  if (activeTab === 'childProgress') {
    const q = searchQuery.trim().toLowerCase();
    const filtered = childGrades.filter((g) => {
      const subj = subjects.find((s) => s.id === g.subjectId);
      return (
        !q ||
        (subj && subj.name[lang].toLowerCase().includes(q)) ||
        g.comment[lang].toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-6">
        <ChildSelector />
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
                {filtered.map((gr) => {
                  const subj = subjects.find((s) => s.id === gr.subjectId);
                  return (
                    <tr key={gr.id}>
                      <td className="py-3 px-4 font-semibold text-[#101010] dark:text-white">
                        {subj?.name[lang]}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-[#777777]">{gr.date}</td>
                      <td className="py-3 px-4 text-xs">
                        {t.dashboard.assessmentTypes[gr.assessmentType]}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#555555] dark:text-[#B5B5B5]">
                        {gr.comment[lang]}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-[#E50914]">
                        {gr.score}/100 ({gr.grade5})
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

  if (activeTab === 'childAttendance') {
    return (
      <div className="space-y-6">
        <ChildSelector />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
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

          <div className="lg:col-span-7 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#141414] text-xs font-semibold text-[#555555] dark:text-[#A3A3A3]">
                  <tr>
                    <th className="py-3 px-4">{t.common.date}</th>
                    <th className="py-3 px-4">{t.common.status}</th>
                    <th className="py-3 px-4">{t.common.note}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
                  {childAttendance.map((att) => (
                    <tr key={att.id}>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums">{att.date}</td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span
                          className={
                            att.status === 'absent'
                              ? 'text-[#E50914]'
                              : att.status === 'late'
                                ? 'text-amber-600'
                                : 'text-emerald-600 dark:text-emerald-400'
                          }
                        >
                          {t.dashboard.attendanceStatus[att.status]}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#777777]">{att.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'homework') {
    return (
      <div className="space-y-6">
        <ChildSelector />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white">
              {t.dashboard.navItems.homework}
            </h3>
            {childHomework.map((hw) => {
              const subj = subjects.find((s) => s.id === hw.subjectId);
              return (
                <div
                  key={hw.id}
                  className="p-4 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#E50914]">
                      {subj?.name[lang]} · <span className="font-mono">{hw.dueDate}</span>
                    </p>
                    <h4 className="text-sm font-bold text-[#101010] dark:text-white mt-0.5">
                      {hw.title[lang]}
                    </h4>
                    <p className="text-xs text-[#555555] dark:text-[#B5B5B5] mt-1">
                      {hw.description[lang]}
                    </p>
                  </div>
                  <span className="text-xs font-semibold shrink-0">
                    {t.dashboard.homeworkStatus[hw.status]}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
            <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white mb-4">
              {t.dashboard.sections.todayTimetable}
            </h3>
            <div className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
              {childTimetable
                .filter((sl) => sl.dayIndex === 6)
                .map((sl) => {
                  const subj = subjects.find((s) => s.id === sl.subjectId);
                  return (
                    <div key={sl.id} className="py-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#101010] dark:text-white">
                        {subj?.name[lang]}
                      </span>
                      <span className="font-mono text-[#777777]">
                        {sl.startTime} · {t.common.room} {sl.room}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'announcements') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.landing.newsTitle}
            </h2>
            {announcements.map((an) => (
              <div
                key={an.id}
                className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] space-y-1.5"
              >
                <span className="text-xs font-semibold text-[#E50914]">
                  {t.dashboard.categories[an.category]} · {an.date}
                </span>
                <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
                  {an.title[lang]}
                </h3>
                <p className="text-sm text-[#555555] dark:text-[#B5B5B5]">{an.body[lang]}</p>
              </div>
            ))}

            <h3 className="font-display text-lg font-bold text-[#101010] dark:text-white pt-2">
              {t.landing.upcomingEventsTitle}
            </h3>
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] flex items-center justify-between gap-4"
              >
                <div>
                  <h4 className="text-sm font-bold text-[#101010] dark:text-white">
                    {ev.title[lang]}
                  </h4>
                  <p className="text-xs text-[#777777]">{ev.location[lang]}</p>
                </div>
                <span className="font-mono text-xs text-[#E50914] font-semibold shrink-0">
                  {ev.date} · {ev.time}
                </span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#101010] dark:text-white">
              {t.dashboard.sections.teacherDirectory}
            </h2>
            <div className="rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818] divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
              {teachers.map((tch) => {
                const subj = subjects.find((s) => s.id === tch.subjectId);
                return (
                  <div key={tch.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#101010] dark:text-white">
                        {tch.fullName}
                      </p>
                      <p className="text-xs text-[#777777]">{subj?.name[lang]}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMsgModalTeacher(tch.fullName)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] hover:border-[#E50914] hover:text-[#E50914] cursor-pointer shrink-0"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>{t.dashboard.sections.contactTeacher}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <Modal
          open={Boolean(msgModalTeacher)}
          onClose={() => setMsgModalTeacher(null)}
          title={`${t.dashboard.sections.contactTeacher}: ${msgModalTeacher}`}
        >
          <form onSubmit={handleSendMessage} className="space-y-4">
            <textarea
              rows={4}
              required
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              placeholder={t.landing.formMessage}
              className="w-full px-3 py-2 text-sm rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] bg-[#F7F7F7] dark:bg-[#101010]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMsgModalTeacher(null)}
                className="px-4 py-2 text-xs font-semibold rounded-md border border-[#EAEAEA] dark:border-[#2A2A2A] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold rounded-md bg-[#E50914] text-white cursor-pointer"
              >
                {t.common.submit}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // Overview
  const lineData = MONTHLY_GPA_SERIES.map((pt) => ({
    label: t.dashboard.months[pt.monthIdx].slice(0, 3),
    value: child?.id === 'st-4' ? Number((pt.studentGpa - 0.25).toFixed(2)) : pt.studentGpa,
    secondaryValue: pt.schoolGpa,
  }));

  return (
    <div className="space-y-6">
      <ChildSelector />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.gpa}</span>
            <GraduationCap className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {child?.gpa.toFixed(2)} / 5.00
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.attendance}</span>
            <Users className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {child?.attendanceRate}%
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.dashboard.kpi.pendingHomework}</span>
            <CheckSquare className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold tabular-nums text-[#101010] dark:text-white">
            {childHomework.filter((h) => h.status === 'pending').length}
          </div>
        </div>
        <div className="p-5 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between text-xs text-[#777777]">
            <span>{t.common.class}</span>
            <BookOpen className="w-4 h-4 text-[#E50914]" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#101010] dark:text-white">
            {childClass?.name}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <h3 className="font-display text-base font-bold text-[#101010] dark:text-white mb-4">
            {t.dashboard.sections.performanceChart}
          </h3>
          <PerformanceLineChart
            data={lineData}
            primaryLabel={child?.fullName || ''}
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.dashboard.navItems.grades}
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('childProgress')}
              className="text-xs font-semibold text-[#E50914] cursor-pointer"
            >
              {t.common.viewDetails} →
            </button>
          </div>
          <div className="divide-y divide-[#EAEAEA] dark:divide-[#2A2A2A]">
            {childGrades.slice(0, 4).map((gr) => {
              const subj = subjects.find((s) => s.id === gr.subjectId);
              return (
                <div key={gr.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-[#101010] dark:text-white">
                      {subj?.name[lang]}
                    </p>
                    <p className="text-[#777777]">{gr.comment[lang]}</p>
                  </div>
                  <span className="font-mono font-bold text-[#E50914] tabular-nums">
                    {gr.score} ({gr.grade5})
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 p-6 rounded-lg border border-[#EAEAEA] dark:border-[#2A2A2A] bg-white dark:bg-[#181818]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-[#101010] dark:text-white">
              {t.landing.newsTitle}
            </h3>
            <Calendar className="w-4 h-4 text-[#777777]" />
          </div>
          <div className="space-y-3">
            {announcements.slice(0, 3).map((an) => (
              <div key={an.id} className="p-3 rounded-md bg-[#F7F7F7] dark:bg-[#141414]">
                <p className="text-[11px] font-semibold text-[#E50914]">
                  {t.dashboard.categories[an.category]} · {an.date}
                </p>
                <p className="text-xs font-bold text-[#101010] dark:text-white mt-0.5">
                  {an.title[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
