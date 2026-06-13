'use client';
import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { attendanceAPI, studentsAPI } from '@/lib/api';
import { AttendanceRecord, Student } from '@/types';
import { Plus, AlertCircle, CalendarCheck } from 'lucide-react';
import clsx from 'clsx';

const SUBJECTS = ['Mathematics', 'Physics', 'Programming', 'English', 'Databases', 'Algorithms'];

const statusConfig = {
  present: { label: 'Present', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  absent: { label: 'Absent', bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-500' },
  late: { label: 'Late', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  excused: { label: 'Excused', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' }
};

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [filters, setFilters] = useState({ subject: '', startDate: '', endDate: '', status: '' });

  const [form, setForm] = useState({
    student: '', date: new Date().toISOString().split('T')[0],
    subject: SUBJECTS[0], status: 'present', notes: ''
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filters.subject) params.subject = filters.subject;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.status) params.status = filters.status;

      const [attRes, studentsRes] = await Promise.all([
        attendanceAPI.getAll(params),
        studentsAPI.getAll({ limit: 200 })
      ]);
      setRecords(attRes.data.data);
      setStudents(studentsRes.data.data);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    if (!form.student) { setFormError('Select a student.'); return; }
    setSaving(true); setFormError('');
    try {
      await attendanceAPI.mark(form);
      setShowModal(false);
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFormError(msg || 'Failed to save record.');
    } finally { setSaving(false); }
  };

  const getStudentName = (r: AttendanceRecord) => {
    if (typeof r.student === 'object') return `${(r.student as Student).firstName} ${(r.student as Student).lastName}`;
    return students.find(s => s._id === r.student)?.fullName || 'Unknown';
  };

  const getStudentGroup = (r: AttendanceRecord) => {
    if (typeof r.student === 'object') return (r.student as Student).group;
    return students.find(s => s._id === r.student)?.group || '';
  };

  // Stats
  const total = records.length;
  const presentCount = records.filter(r => r.status === 'present').length;
  const absentCount = records.filter(r => r.status === 'absent').length;
  const lateCount = records.filter(r => r.status === 'late').length;
  const rate = total > 0 ? ((presentCount + lateCount * 0.5) / total * 100) : 0;

  return (
    <>
      <Header title="Attendance" subtitle="Track and manage student attendance" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total Records', value: total, color: 'text-gray-900' },
              { label: 'Present', value: `${presentCount} (${total ? Math.round(presentCount/total*100) : 0}%)`, color: 'text-emerald-600' },
              { label: 'Absent', value: `${absentCount} (${total ? Math.round(absentCount/total*100) : 0}%)`, color: 'text-rose-600' },
              { label: 'Effective Rate', value: `${rate.toFixed(1)}%`, color: rate >= 75 ? 'text-emerald-600' : rate >= 55 ? 'text-amber-600' : 'text-rose-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className="card p-4">
                <p className="text-xs text-gray-500">{label}</p>
                <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="page-title">Attendance Records</h2>
            <button className="btn-primary" onClick={() => { setFormError(''); setShowModal(true); }}>
              <Plus className="w-4 h-4" /> Mark Attendance
            </button>
          </div>

          {/* Filters */}
          <div className="card p-4 flex flex-wrap gap-3">
            <select className="input w-44" value={filters.subject} onChange={e => setFilters(f => ({ ...f, subject: e.target.value }))}>
              <option value="">All Subjects</option>
              {SUBJECTS.map(s => <option key={s}>{s}</option>)}
            </select>
            <select className="input w-36" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
              <option value="">All Status</option>
              {Object.entries(statusConfig).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
            </select>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 whitespace-nowrap">From:</label>
              <input className="input w-36" type="date" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-500 whitespace-nowrap">To:</label>
              <input className="input w-36" type="date" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} />
            </div>
          </div>

          {loading ? <LoadingSpinner /> : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>{['Student', 'Group', 'Subject', 'Date', 'Status', 'Notes'].map(h => <th key={h} className="table-header">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {records.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No records found</td></tr>
                  ) : records.map(r => {
                    const sc = statusConfig[r.status];
                    return (
                      <tr key={r._id} className="hover:bg-gray-50/50">
                        <td className="table-cell font-medium text-gray-800">{getStudentName(r)}</td>
                        <td className="table-cell">
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium">{getStudentGroup(r)}</span>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center gap-1.5">
                            <CalendarCheck className="w-3.5 h-3.5 text-indigo-400" />
                            <span className="text-sm">{r.subject}</span>
                          </div>
                        </td>
                        <td className="table-cell text-gray-400 text-xs">{new Date(r.date).toLocaleDateString()}</td>
                        <td className="table-cell">
                          <span className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium', sc.bg, sc.text)}>
                            <span className={clsx('w-1.5 h-1.5 rounded-full', sc.dot)} />
                            {sc.label}
                          </span>
                        </td>
                        <td className="table-cell text-gray-400 text-xs">{r.notes || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Mark Attendance">
        <div className="space-y-4">
          {formError && <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg px-3 py-2 text-sm"><AlertCircle className="w-4 h-4"/>{formError}</div>}
          <div>
            <label className="label">Student *</label>
            <select className="input" value={form.student} onChange={e => setForm(f => ({ ...f, student: e.target.value }))}>
              <option value="">Select student...</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.firstName} {s.lastName} — {s.group}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Subject</label>
              <select className="input" value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {Object.entries(statusConfig).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Notes</label>
              <input className="input" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional..." />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Record'}</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
