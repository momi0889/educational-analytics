'use client';
import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/Header';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import { lessonsAPI, studentsAPI } from '@/lib/api';
import { ChevronLeft, ChevronRight, CalendarDays, Plus, CalendarPlus, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import clsx from 'clsx';

interface Lesson {
  _id: string;
  student: { _id: string; firstName: string; lastName: string; studentId: string; group: string } | string;
  studentName: string;
  teacherName: string;
  date: string;
  startTime: string;
  endTime: string;
  subject: string;
  topic: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  isAutoScheduled: boolean;
}

interface Student { _id: string; firstName: string; lastName: string; group: string; }

const TEACHERS = ['Dr. Kamoliddin Nazarov', 'Prof. Malika Umarova', 'Dr. Zafar Toshmatov'];
const SUBJECTS = ['Mathematics', 'Physics', 'Programming', 'English', 'Databases', 'Algorithms'];

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 8–19

const getMonday = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (date: Date, n: number) => {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
};

const timeToMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

const statusConfig = {
  scheduled: { bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-l-indigo-500' },
  completed: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-l-emerald-500' },
  cancelled: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-500 dark:text-gray-400', border: 'border-l-gray-400' },
};

const GRID_START_MIN = 8 * 60;  // 8:00
const GRID_END_MIN = 20 * 60;   // 20:00
const GRID_PX = 600;            // total grid height in px

export default function SchedulePage() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';

  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [allLessons, setAllLessons] = useState<Lesson[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoLoading, setAutoLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [form, setForm] = useState({
    student: '', teacherName: TEACHERS[0], date: '',
    startTime: '09:00', endTime: '10:30',
    subject: SUBJECTS[0], topic: '', notes: ''
  });

  // When opening add-lesson modal as teacher, pre-fill own name
  const openAdd = () => {
    setForm(f => ({ ...f, teacherName: (isTeacher && user?.name) ? user.name : TEACHERS[0] }));
    setShowModal(true);
  };

  // Teacher sees only their own lessons; admin sees all
  const lessons = isTeacher && user?.name
    ? allLessons.filter(l => l.teacherName === user.name)
    : allLessons;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [lessonsRes, studentsRes] = await Promise.all([
        lessonsAPI.getWeek(weekStart.toISOString()),
        studentsAPI.getAll({ limit: 200 })
      ]);
      setAllLessons(lessonsRes.data.data);
      setStudents(studentsRes.data.data);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }, [weekStart]);

  useEffect(() => { load(); }, [load]);

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getLessonsForDay = (date: Date) =>
    lessons.filter(l => {
      const ld = new Date(l.date);
      return ld.getFullYear() === date.getFullYear() &&
        ld.getMonth() === date.getMonth() &&
        ld.getDate() === date.getDate();
    });

  const handleAutoSchedule = async () => {
    setAutoLoading(true);
    try {
      const res = await lessonsAPI.autoSchedule();
      setSuccessMsg(res.data.message);
      setTimeout(() => setSuccessMsg(''), 4000);
      load();
    } finally { setAutoLoading(false); }
  };

  const handleSave = async () => {
    if (!form.student || !form.date) return;
    setSaving(true);
    try {
      await lessonsAPI.create(form);
      setShowModal(false);
      load();
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setSuccessMsg(msg || 'Failed to create lesson.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } finally { setSaving(false); }
  };

  const handleStatusChange = async (id: string, status: string) => {
    await lessonsAPI.update(id, { status });
    load();
  };

  const formatDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const isToday = (d: Date) => {
    const t = new Date();
    return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
  };

  const totalScheduled = lessons.filter(l => l.status === 'scheduled').length;
  const totalCompleted = lessons.filter(l => l.status === 'completed').length;

  return (
    <>
      <Header title="Schedule" subtitle="Extra lesson calendar — conflict-free teacher scheduling" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-4">
          {successMsg && (
            <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 rounded-xl px-4 py-3 text-sm">
              <CheckCircle className="w-4 h-4" /> {successMsg}
            </div>
          )}

          {/* Stats + controls */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-4">
              <div className="card px-4 py-2.5 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-indigo-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-slate-200">{lessons.length} lessons this week</span>
                <span className="text-xs text-gray-400">({totalScheduled} upcoming · {totalCompleted} done)</span>
              </div>
            </div>
            <div className="flex gap-2">
              {!isTeacher && (
                <button className="btn-secondary text-sm" onClick={handleAutoSchedule} disabled={autoLoading}>
                  <CalendarPlus className={clsx('w-4 h-4', autoLoading && 'animate-pulse')} />
                  {autoLoading ? 'Scheduling...' : 'Auto-Schedule Risk Students'}
                </button>
              )}
              <button className="btn-primary text-sm" onClick={openAdd}>
                <Plus className="w-4 h-4" /> Add Lesson
              </button>
            </div>
          </div>

          {/* Week navigation */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setWeekStart(d => addDays(d, -7))} className="btn-secondary px-3 py-2">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-center">
                <p className="font-semibold text-gray-900 dark:text-slate-100">
                  {formatDate(weekStart)} — {formatDate(addDays(weekStart, 6))}
                </p>
                <p className="text-xs text-gray-400 dark:text-slate-500">Week View</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setWeekStart(getMonday(new Date()))} className="btn-secondary text-xs px-3 py-2">Today</button>
                <button onClick={() => setWeekStart(d => addDays(d, 7))} className="btn-secondary px-3 py-2">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {loading ? <LoadingSpinner /> : (
              <div className="overflow-x-auto">
                <div className="min-w-[700px]">
                  {/* Day headers */}
                  <div className="grid grid-cols-8 gap-1 mb-2">
                    <div className="w-12" />
                    {weekDays.map((d, i) => (
                      <div key={i} className={clsx('text-center py-2 rounded-lg', isToday(d) ? 'bg-indigo-600 text-white' : 'bg-gray-50 dark:bg-slate-800')}>
                        <p className="text-xs font-medium">{DAY_LABELS[i]}</p>
                        <p className={clsx('text-sm font-bold', isToday(d) ? 'text-white' : 'text-gray-700 dark:text-slate-200')}>{d.getDate()}</p>
                      </div>
                    ))}
                  </div>

                  {/* Time grid */}
                  <div className="relative grid grid-cols-8 gap-1" style={{ height: `${GRID_PX}px` }}>
                    {/* Hour labels */}
                    <div className="relative w-12">
                      {HOURS.map(h => (
                        <div
                          key={h}
                          className="absolute text-[10px] text-gray-400 dark:text-slate-500 -translate-y-2 right-1"
                          style={{ top: `${((h * 60 - GRID_START_MIN) / (GRID_END_MIN - GRID_START_MIN)) * GRID_PX}px` }}
                        >
                          {h}:00
                        </div>
                      ))}
                    </div>

                    {/* Day columns */}
                    {weekDays.map((day, di) => {
                      const dayLessons = getLessonsForDay(day);
                      return (
                        <div key={di} className="relative border-l border-gray-100 dark:border-slate-700">
                          {/* Hour lines */}
                          {HOURS.map(h => (
                            <div
                              key={h}
                              className="absolute w-full border-t border-gray-100 dark:border-slate-700/50"
                              style={{ top: `${((h * 60 - GRID_START_MIN) / (GRID_END_MIN - GRID_START_MIN)) * GRID_PX}px` }}
                            />
                          ))}

                          {/* Lesson blocks */}
                          {dayLessons.map(lesson => {
                            const startMin = timeToMinutes(lesson.startTime);
                            const endMin = timeToMinutes(lesson.endTime);
                            const top = ((startMin - GRID_START_MIN) / (GRID_END_MIN - GRID_START_MIN)) * GRID_PX;
                            const height = Math.max(((endMin - startMin) / (GRID_END_MIN - GRID_START_MIN)) * GRID_PX, 40);
                            const sc = statusConfig[lesson.status];

                            return (
                              <div
                                key={lesson._id}
                                className={clsx(
                                  'absolute left-0.5 right-0.5 rounded-lg px-2 py-1 border-l-2 cursor-pointer overflow-hidden',
                                  sc.bg, sc.text, sc.border, 'hover:opacity-80 transition-opacity'
                                )}
                                style={{ top: `${top}px`, height: `${height}px` }}
                                title={`${lesson.studentName} · ${lesson.subject} · ${lesson.teacherName}`}
                              >
                                <p className="text-[10px] font-bold truncate">{lesson.startTime}</p>
                                <p className="text-[10px] truncate font-medium">{lesson.studentName}</p>
                                <p className="text-[10px] truncate opacity-70">{lesson.subject}</p>
                                {lesson.isAutoScheduled && (
                                  <span className="text-[8px] font-bold opacity-60">AUTO</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Lesson list */}
          <div className="card overflow-hidden">
            <div className="px-5 py-3 border-b border-gray-50 dark:border-slate-700 flex items-center justify-between">
              <h2 className="section-title">All Lessons This Week</h2>
              <div className="flex gap-2 text-xs">
                {['scheduled', 'completed', 'cancelled'].map(s => (
                  <span key={s} className={clsx('px-2 py-1 rounded-md font-medium capitalize',
                    s === 'scheduled' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400' :
                    s === 'completed' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' :
                    'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-slate-400'
                  )}>
                    {lessons.filter(l => l.status === s).length} {s}
                  </span>
                ))}
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr>
                  {['Student', 'Teacher', 'Subject', 'Date', 'Time', 'Status', 'Actions'].map(h => (
                    <th key={h} className="table-header">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lessons.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-gray-400 text-sm">No lessons scheduled this week</td></tr>
                ) : lessons.map(l => {
                  const sc = statusConfig[l.status];
                  return (
                    <tr key={l._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-700/30 group">
                      <td className="table-cell">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-slate-100 text-sm">{l.studentName}</p>
                          {l.isAutoScheduled && <span className="text-[10px] text-indigo-400 font-semibold">AUTO</span>}
                        </div>
                      </td>
                      <td className="table-cell text-xs">{l.teacherName}</td>
                      <td className="table-cell">
                        <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400 text-xs rounded-md">{l.subject}</span>
                      </td>
                      <td className="table-cell text-xs text-gray-500 dark:text-slate-400">
                        {new Date(l.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 text-xs">
                          <Clock className="w-3 h-3 text-gray-400" />
                          {l.startTime}–{l.endTime}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium capitalize', sc.bg, sc.text)}>
                          {l.status}
                        </span>
                      </td>
                      <td className="table-cell">
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                          {l.status === 'scheduled' && (
                            <button onClick={() => handleStatusChange(l._id, 'completed')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded-lg transition-colors" title="Mark completed">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {l.status !== 'cancelled' && (
                            <button onClick={() => handleStatusChange(l._id, 'cancelled')} className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors" title="Cancel">
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Extra Lesson">
        <div className="space-y-4">
          <div>
            <label className="label">Student *</label>
            <select className="input" value={form.student} onChange={e => setForm(f => ({ ...f, student: e.target.value }))}>
              <option value="">Select student...</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} — {s.group}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Teacher *</label>
              {isTeacher ? (
                <input className="input bg-gray-50 dark:bg-slate-700 cursor-not-allowed" readOnly value={form.teacherName} />
              ) : (
                <select className="input" value={form.teacherName} onChange={e => setForm(f => ({ ...f, teacherName: e.target.value }))}>
                  {TEACHERS.map(t => <option key={t}>{t}</option>)}
                </select>
              )}
            </div>
            <div>
              <label className="label">Subject</label>
              <select className="input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date *</label>
              <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div>
              <label className="label">Start Time</label>
              <input className="input" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} />
            </div>
            <div className="col-span-2">
              <label className="label">Topic</label>
              <input className="input" value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} placeholder="e.g. Extra Support — Algorithms" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Creating...' : 'Create Lesson'}</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
