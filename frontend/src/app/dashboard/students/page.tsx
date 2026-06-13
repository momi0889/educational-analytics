'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { studentsAPI } from '@/lib/api';
import { Student } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import {
  Plus, RefreshCw, AlertCircle, Search, ChevronLeft, ChevronRight,
  Eye, Edit2, Trash2, ChevronsLeft, ChevronsRight, Filter
} from 'lucide-react';
import clsx from 'clsx';
import { RiskBadge } from '@/components/ui/RiskBadge';

const PAGE_SIZES = [25, 50, 100, 200];
const MAJORS = ['Computer Science', 'Information Systems', 'Software Engineering', 'Data Science', 'Cybersecurity'];

const statusColor: Record<string, string> = {
  improved:         'bg-emerald-50 text-emerald-700 border-emerald-200',
  stable:           'bg-blue-50 text-blue-700 border-blue-200',
  declined:         'bg-amber-50 text-amber-700 border-amber-200',
  risk:             'bg-rose-50 text-rose-700 border-rose-200',
  needs_attention:  'bg-orange-50 text-orange-700 border-orange-200',
};

export default function StudentsPage() {
  const { user } = useAuth();

  // ── server-side state ──
  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal]       = useState(0);
  const [groups, setGroups]     = useState<string[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');

  // ── filters / pagination ──
  const [page, setPage]         = useState(1);
  const [limit, setLimit]       = useState(50);
  const [search, setSearch]     = useState('');
  const [groupFilter, setGroup] = useState('');
  const [yearFilter, setYear]   = useState('');
  const [statusFilter, setStatus] = useState('');
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── modals ──
  const [showAdd, setShowAdd]   = useState(false);
  const [editSt, setEditSt]     = useState<Student | null>(null);
  const [viewSt, setViewSt]     = useState<Student | null>(null);
  const [saving, setSaving]     = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm]         = useState({
    studentId: '', firstName: '', lastName: '', email: '',
    group: '', year: 1, major: 'Computer Science', phone: ''
  });

  // ── load (server-side) ──
  const load = useCallback(async (pg = page) => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string | number> = { page: pg, limit };
      if (search)      params.search = search;
      if (groupFilter) params.group  = groupFilter;
      if (yearFilter)  params.year   = yearFilter;
      if (statusFilter)params.status = statusFilter;

      const res = await studentsAPI.getAll(params);
      setStudents(res.data.data);
      setTotal(res.data.total ?? res.data.data.length);
    } catch {
      setError('Failed to load students. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, groupFilter, yearFilter, statusFilter]);

  // load groups once for filter dropdown
  useEffect(() => {
    studentsAPI.getGroups()
      .then(r => setGroups(r.data.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => { load(page); }, [page, limit, groupFilter, yearFilter, statusFilter]);

  // debounced search
  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => load(1), 400);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  // ── save ──
  const handleSave = async () => {
    if (!form.studentId || !form.firstName || !form.lastName || !form.email || !form.group) {
      setFormError('Please fill in all required fields.');
      return;
    }
    setSaving(true); setFormError('');
    try {
      if (editSt) {
        await studentsAPI.update(editSt._id, form);
        setEditSt(null);
      } else {
        await studentsAPI.create(form);
        setShowAdd(false);
      }
      load(page);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setFormError(msg || 'Failed to save student.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s: Student) => {
    if (!confirm(`Remove ${s.fullName || s.firstName + ' ' + s.lastName} from active students?`)) return;
    try {
      await studentsAPI.delete(s._id);
      load(page);
    } catch { /* ignore */ }
  };

  const openAdd = () => {
    setForm({ studentId: '', firstName: '', lastName: '', email: '', group: '', year: 1, major: 'Computer Science', phone: '' });
    setFormError('');
    setShowAdd(true);
  };

  const openEdit = (s: Student) => {
    setForm({ studentId: s.studentId, firstName: s.firstName, lastName: s.lastName,
      email: s.email, group: s.group, year: s.year, major: s.major, phone: s.phone || '' });
    setFormError('');
    setEditSt(s);
  };

  // ── pagination helpers ──
  const goTo = (p: number) => setPage(Math.max(1, Math.min(totalPages, p)));

  const pageButtons = () => {
    const btns: number[] = [];
    const start = Math.max(1, Math.min(totalPages - 4, page - 2));
    for (let i = start; i <= Math.min(totalPages, start + 4); i++) btns.push(i);
    return btns;
  };

  // ── form ──
  const StudentForm = () => (
    <div className="space-y-4">
      {formError && (
        <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg px-3 py-2 text-sm">
          <AlertCircle className="w-4 h-4" />{formError}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Student ID *</label>
          <input className="input" value={form.studentId} onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} placeholder="STU00001" />
        </div>
        <div>
          <label className="label">Year *</label>
          <select className="input" value={form.year} onChange={e => setForm(f => ({ ...f, year: +e.target.value }))}>
            {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
        <div>
          <label className="label">First Name *</label>
          <input className="input" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} placeholder="Amir" />
        </div>
        <div>
          <label className="label">Last Name *</label>
          <input className="input" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} placeholder="Karimov" />
        </div>
        <div className="col-span-2">
          <label className="label">Email *</label>
          <input className="input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="amir@student.edu.uz" />
        </div>
        <div>
          <label className="label">Group *</label>
          <input className="input" value={form.group} onChange={e => setForm(f => ({ ...f, group: e.target.value }))} placeholder="CS-1A" />
        </div>
        <div>
          <label className="label">Major</label>
          <select className="input" value={form.major} onChange={e => setForm(f => ({ ...f, major: e.target.value }))}>
            {MAJORS.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+998 90 123 4567" />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button className="btn-secondary" onClick={() => { setShowAdd(false); setEditSt(null); }}>Cancel</button>
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : editSt ? 'Update Student' : 'Add Student'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <Header title="Students" subtitle="Manage and monitor student records" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-4">

          {/* Top bar */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="page-title">Student Roster</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                <span className="font-semibold text-gray-800">{total.toLocaleString()}</span> active students
                {groupFilter && ` · Group: ${groupFilter}`}
                {yearFilter  && ` · Year ${yearFilter}`}
                {statusFilter&& ` · Status: ${statusFilter}`}
              </p>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary" onClick={() => load(page)} disabled={loading}>
                <RefreshCw className={clsx('w-4 h-4', loading && 'animate-spin')} /> Refresh
              </button>
              <button className="btn-primary" onClick={openAdd}>
                <Plus className="w-4 h-4" /> Add Student
              </button>
            </div>
          </div>

          {/* Filter bar */}
          <div className="card p-3 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input pl-9 w-full text-sm"
                placeholder="Search name, ID, email…"
                value={search}
                onChange={e => handleSearch(e.target.value)}
              />
            </div>

            <select className="input w-40 text-sm" value={groupFilter} onChange={e => { setGroup(e.target.value); setPage(1); }}>
              <option value="">All Groups</option>
              {groups.map(g => <option key={g}>{g}</option>)}
            </select>

            <select className="input w-28 text-sm" value={yearFilter} onChange={e => { setYear(e.target.value); setPage(1); }}>
              <option value="">All Years</option>
              {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>

            <select className="input w-40 text-sm" value={statusFilter} onChange={e => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All Status</option>
              <option value="improved">Improved</option>
              <option value="stable">Stable</option>
              <option value="declined">Declined</option>
              <option value="risk">Risk</option>
              <option value="needs_attention">Needs Attention</option>
            </select>

            <div className="flex items-center gap-2 ml-auto">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-500">Per page:</span>
              <select className="input w-20 text-xs py-1.5" value={limit} onChange={e => { setLimit(+e.target.value); setPage(1); }}>
                {PAGE_SIZES.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl px-4 py-3 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />{error}
            </div>
          )}

          {/* Table */}
          <div className="card overflow-hidden">
            {loading ? (
              <div className="py-16">
                <LoadingSpinner text="Loading students…" />
              </div>
            ) : students.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-sm">No students found</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="table-header w-12">#</th>
                      <th className="table-header">Student</th>
                      <th className="table-header">Group</th>
                      <th className="table-header">Major</th>
                      <th className="table-header w-16">Year</th>
                      <th className="table-header">Status</th>
                      <th className="table-header">Teacher</th>
                      {user?.role === 'admin' && <th className="table-header text-center w-24">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s, idx) => (
                      <tr key={s._id} className="hover:bg-gray-50/50 transition-colors group">
                        <td className="table-cell text-gray-400 text-xs">
                          {(page - 1) * limit + idx + 1}
                        </td>
                        <td className="table-cell">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {s.fullName || `${s.firstName} ${s.lastName}`}
                            </p>
                            <p className="text-xs text-gray-400">{s.studentId} · {s.email}</p>
                          </div>
                        </td>
                        <td className="table-cell">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                            {s.group}
                          </span>
                        </td>
                        <td className="table-cell text-gray-600 text-xs">{s.major}</td>
                        <td className="table-cell text-gray-500 text-xs">Y{s.year}</td>
                        <td className="table-cell">
                          <span className={clsx(
                            'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border',
                            statusColor[s.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'
                          )}>
                            {s.status === 'needs_attention' ? 'Attention' : (s.status?.charAt(0).toUpperCase() + s.status?.slice(1)) || '—'}
                          </span>
                        </td>
                        <td className="table-cell text-gray-500 text-xs truncate max-w-[140px]">
                          {s.assignedTeacher || '—'}
                        </td>
                        {user?.role === 'admin' && (
                          <td className="table-cell">
                            <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setViewSt(s)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg" title="View">
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => openEdit(s)} className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg" title="Edit">
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => handleDelete(s)} className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg" title="Delete">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-50">
                <p className="text-xs text-gray-400">
                  Showing {((page - 1) * limit + 1).toLocaleString()}–{Math.min(page * limit, total).toLocaleString()} of <span className="font-semibold text-gray-700">{total.toLocaleString()}</span> students
                </p>
                <div className="flex items-center gap-1">
                  <button onClick={() => goTo(1)} disabled={page === 1} className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50" title="First">
                    <ChevronsLeft className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => goTo(page - 1)} disabled={page === 1} className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50" title="Prev">
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  {pageButtons().map(p => (
                    <button
                      key={p}
                      onClick={() => goTo(p)}
                      className={clsx(
                        'w-8 h-8 text-xs rounded-lg border transition-colors',
                        p === page ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                      )}
                    >
                      {p}
                    </button>
                  ))}
                  <button onClick={() => goTo(page + 1)} disabled={page === totalPages} className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50" title="Next">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => goTo(totalPages)} disabled={page === totalPages} className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50" title="Last">
                    <ChevronsRight className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs text-gray-400 ml-2">Page {page}/{totalPages}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Add */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add New Student">
        <StudentForm />
      </Modal>

      {/* Edit */}
      <Modal isOpen={!!editSt} onClose={() => setEditSt(null)} title="Edit Student">
        <StudentForm />
      </Modal>

      {/* View */}
      {viewSt && (
        <Modal isOpen={!!viewSt} onClose={() => setViewSt(null)} title="Student Details" size="lg">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-700 text-2xl font-bold">
                {viewSt.firstName.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">{viewSt.fullName || `${viewSt.firstName} ${viewSt.lastName}`}</h3>
                <p className="text-sm text-gray-500">{viewSt.studentId} · {viewSt.group} · Year {viewSt.year}</p>
                <p className="text-sm text-gray-400">{viewSt.major}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400">Email</p>
                <p className="font-medium text-gray-700 truncate">{viewSt.email}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400">Phone</p>
                <p className="font-medium text-gray-700">{viewSt.phone || '—'}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400">Status</p>
                <p className="font-medium text-gray-700 capitalize">{viewSt.status || '—'}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400">Assigned Teacher</p>
                <p className="font-medium text-gray-700">{viewSt.assignedTeacher || '—'}</p>
              </div>
            </div>
            {viewSt.recommendations?.length > 0 && (
              <div className="bg-amber-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-amber-700 mb-2">Recommendations</p>
                <ul className="space-y-1">
                  {viewSt.recommendations.map((r, i) => (
                    <li key={i} className="text-xs text-amber-600 flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-1.5 flex-shrink-0" />{r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button className="btn-secondary w-full justify-center" onClick={() => setViewSt(null)}>Close</button>
          </div>
        </Modal>
      )}
    </>
  );
}
