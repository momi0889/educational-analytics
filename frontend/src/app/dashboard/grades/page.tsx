'use client';
import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { gradesAPI, studentsAPI } from '@/lib/api';
import { Grade, Student } from '@/types';
import { Plus, Trash2, AlertCircle, BookOpen } from 'lucide-react';

const SUBJECTS = ['Mathematics', 'Physics', 'Programming', 'English', 'Databases', 'Algorithms'];
const EXAM_TYPES = ['homework', 'quiz', 'midterm', 'final', 'project'];
const SEMESTERS = ['2024-Spring', '2024-Fall', '2025-Spring'];

const scoreColor = (score: number) =>
  score >= 75 ? 'text-emerald-600 bg-emerald-50' :
  score >= 55 ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50';

export default function GradesPage() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [filters, setFilters] = useState({ subject: '', semester: '', studentId: '' });

  const [form, setForm] = useState({
    student: '', subject: SUBJECTS[0], score: 75, examType: 'midterm', semester: SEMESTERS[2],
    date: new Date().toISOString().split('T')[0], notes: ''
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [gradesRes, studentsRes] = await Promise.all([
        gradesAPI.getAll(filters),
        studentsAPI.getAll({ limit: 200 })
      ]);
      setGrades(gradesRes.data.data);
      setStudents(studentsRes.data.data);
    } catch { setError('Failed to load grades.'); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!form.student) { setFormError('Please select a student.'); return; }
    setSaving(true); setFormError('');
    try {
      await gradesAPI.create(form);
      setShowModal(false);
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFormError(msg || 'Failed to save grade.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this grade record?')) return;
    await gradesAPI.delete(id);
    load();
  };

  const getStudentName = (grade: Grade) => {
    if (typeof grade.student === 'object') return `${(grade.student as Student).firstName} ${(grade.student as Student).lastName}`;
    const s = students.find(st => st._id === grade.student);
    return s ? `${s.firstName} ${s.lastName}` : 'Unknown';
  };

  const avgScore = grades.length > 0 ? grades.reduce((s, g) => s + g.score, 0) / grades.length : 0;

  return (
    <>
      <Header title="Grades" subtitle="Record and manage student assessment scores" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-4">
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total Records', value: grades.length },
              { label: 'Average Score', value: avgScore.toFixed(1) },
              { label: '≥ 75 (Good)', value: grades.filter(g => g.score >= 75).length },
              { label: '< 55 (At-Risk)', value: grades.filter(g => g.score < 55).length }
            ].map(({ label, value }) => (
              <div key={label} className="card p-4">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="page-title">Grade Records</h2>
            <button className="btn-primary" onClick={() => { setForm(f => ({ ...f, student: '' })); setFormError(''); setShowModal(true); }}>
              <Plus className="w-4 h-4" /> Add Grade
            </button>
          </div>

          {/* Filters */}
          <div className="card p-4">
            <div className="flex flex-wrap gap-3">
              <select className="input w-44" value={filters.subject} onChange={e => setFilters(f => ({ ...f, subject: e.target.value }))}>
                <option value="">All Subjects</option>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
              <select className="input w-40" value={filters.semester} onChange={e => setFilters(f => ({ ...f, semester: e.target.value }))}>
                <option value="">All Semesters</option>
                {SEMESTERS.map(s => <option key={s}>{s}</option>)}
              </select>
              <select className="input w-52" value={filters.studentId} onChange={e => setFilters(f => ({ ...f, studentId: e.target.value }))}>
                <option value="">All Students</option>
                {students.map(s => (
                  <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.studentId})</option>
                ))}
              </select>
            </div>
          </div>

          {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm flex items-center gap-2"><AlertCircle className="w-4 h-4" />{error}</div>}

          {loading ? <LoadingSpinner /> : (
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr>
                    {['Student', 'Subject', 'Exam Type', 'Score', 'Semester', 'Date', ''].map(h => (
                      <th key={h} className="table-header">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {grades.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-gray-400 text-sm">No grade records found</td></tr>
                  ) : grades.map(g => (
                    <tr key={g._id} className="hover:bg-gray-50/50 group">
                      <td className="table-cell font-medium text-gray-800">{getStudentName(g)}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-sm">{g.subject}</span>
                        </div>
                      </td>
                      <td className="table-cell capitalize">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-xs">{g.examType}</span>
                      </td>
                      <td className="table-cell">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-bold ${scoreColor(g.score)}`}>
                          {g.score}
                        </span>
                      </td>
                      <td className="table-cell text-gray-500 text-xs">{g.semester}</td>
                      <td className="table-cell text-gray-400 text-xs">{new Date(g.date).toLocaleDateString()}</td>
                      <td className="table-cell">
                        <button onClick={() => handleDelete(g._id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Grade Record">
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
              <label className="label">Exam Type</label>
              <select className="input capitalize" value={form.examType} onChange={e => setForm(f => ({ ...f, examType: e.target.value }))}>
                {EXAM_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Score (0–100)</label>
              <input className="input" type="number" min={0} max={100} value={form.score} onChange={e => setForm(f => ({ ...f, score: +e.target.value }))} />
            </div>
            <div>
              <label className="label">Semester</label>
              <select className="input" value={form.semester} onChange={e => setForm(f => ({ ...f, semester: e.target.value }))}>
                {SEMESTERS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Date</label>
              <input className="input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleAdd} disabled={saving}>{saving ? 'Saving...' : 'Save Grade'}</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
