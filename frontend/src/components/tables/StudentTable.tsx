'use client';
import { useState, useMemo } from 'react';
import { Student, StudentAnalytics } from '@/types';
import { RiskBadge } from '@/components/ui/RiskBadge';
import { ChevronUp, ChevronDown, ChevronsUpDown, Eye, Edit2, Trash2 } from 'lucide-react';
import clsx from 'clsx';

interface Row extends Student {
  analytics?: StudentAnalytics;
}

interface Props {
  students: Row[];
  onView?: (s: Row) => void;
  onEdit?: (s: Row) => void;
  onDelete?: (s: Row) => void;
  showActions?: boolean;
  isAdmin?: boolean;
}

type SortKey = 'fullName' | 'group' | 'year' | 'avgGrade' | 'attendanceRate' | 'performanceIndex' | 'rank';
type SortDir = 'asc' | 'desc';

const SortIcon = ({ field, current, dir }: { field: SortKey; current: SortKey; dir: SortDir }) => {
  if (field !== current) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-300" />;
  return dir === 'asc'
    ? <ChevronUp className="w-3.5 h-3.5 text-indigo-600" />
    : <ChevronDown className="w-3.5 h-3.5 text-indigo-600" />;
};

const ScoreBar = ({ value, max = 100 }: { value: number; max?: number }) => {
  const pct = Math.round((value / max) * 100);
  const color = value >= 75 ? 'bg-emerald-500' : value >= 55 ? 'bg-amber-500' : 'bg-rose-500';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full', color)} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-medium text-gray-700 w-8">{value.toFixed(1)}</span>
    </div>
  );
};

export default function StudentTable({ students, onView, onEdit, onDelete, showActions = true, isAdmin = false }: Props) {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('rank');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const groups = useMemo(() => [...new Set(students.map((s) => s.group))].sort(), [students]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let rows = students;
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter((s) =>
        s.fullName?.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    }
    if (groupFilter) rows = rows.filter((s) => s.group === groupFilter);
    if (riskFilter) rows = rows.filter((s) => s.analytics?.riskLevel === riskFilter);

    rows.sort((a, b) => {
      let av: number | string = 0, bv: number | string = 0;
      switch (sortKey) {
        case 'fullName': av = a.fullName || ''; bv = b.fullName || ''; break;
        case 'group': av = a.group; bv = b.group; break;
        case 'year': av = a.year; bv = b.year; break;
        case 'avgGrade': av = a.analytics?.avgGrade ?? 0; bv = b.analytics?.avgGrade ?? 0; break;
        case 'attendanceRate': av = a.analytics?.attendanceRate ?? 0; bv = b.analytics?.attendanceRate ?? 0; break;
        case 'performanceIndex': av = a.analytics?.performanceIndex ?? 0; bv = b.analytics?.performanceIndex ?? 0; break;
        case 'rank': av = a.analytics?.rank ?? 999; bv = b.analytics?.rank ?? 999; break;
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return rows;
  }, [students, search, groupFilter, riskFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const th = (label: string, key: SortKey) => (
    <th className="table-header" onClick={() => handleSort(key)}>
      <div className="flex items-center gap-1">
        {label}
        <SortIcon field={key} current={sortKey} dir={sortDir} />
      </div>
    </th>
  );

  return (
    <div className="card overflow-hidden">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-gray-50">
        <input
          className="input max-w-xs text-sm"
          placeholder="Search name, ID, email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select
          className="input w-36"
          value={groupFilter}
          onChange={(e) => { setGroupFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Groups</option>
          {groups.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select
          className="input w-36"
          value={riskFilter}
          onChange={(e) => { setRiskFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Risk Levels</option>
          <option value="low">Low Risk</option>
          <option value="medium">Medium Risk</option>
          <option value="high">High Risk</option>
        </select>
        <span className="text-xs text-gray-400 ml-auto">
          {filtered.length} student{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              {th('Rank', 'rank')}
              {th('Student', 'fullName')}
              {th('Group', 'group')}
              {th('Year', 'year')}
              {th('Avg Grade', 'avgGrade')}
              {th('Attendance', 'attendanceRate')}
              {th('Performance', 'performanceIndex')}
              <th className="table-header">Risk</th>
              {showActions && <th className="table-header text-center">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={showActions ? 9 : 8} className="text-center py-12 text-gray-400 text-sm">
                  No students found
                </td>
              </tr>
            ) : (
              pageData.map((s) => (
                <tr key={s._id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="table-cell">
                    {s.analytics?.rank ? (
                      <span className={clsx(
                        'inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-bold',
                        s.analytics.rank <= 3 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
                      )}>
                        {s.analytics.rank}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="table-cell">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{s.fullName || `${s.firstName} ${s.lastName}`}</p>
                      <p className="text-xs text-gray-400">{s.studentId}</p>
                    </div>
                  </td>
                  <td className="table-cell">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-medium">
                      {s.group}
                    </span>
                  </td>
                  <td className="table-cell text-gray-500">Y{s.year}</td>
                  <td className="table-cell">
                    {s.analytics ? <ScoreBar value={s.analytics.avgGrade} /> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="table-cell">
                    {s.analytics ? <ScoreBar value={s.analytics.attendanceRate} /> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="table-cell">
                    {s.analytics ? <ScoreBar value={s.analytics.performanceIndex} /> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="table-cell">
                    {s.analytics ? <RiskBadge level={s.analytics.riskLevel} /> : <span className="text-gray-300">—</span>}
                  </td>
                  {showActions && (
                    <td className="table-cell">
                      <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {onView && (
                          <button onClick={() => onView(s)} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="View">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onEdit && (
                          <button onClick={() => onEdit(s)} className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDelete && isAdmin && (
                          <button onClick={() => onDelete(s)} className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-50">
          <p className="text-xs text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-2.5 py-1 text-xs rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              Prev
            </button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={clsx(
                    'w-7 h-7 text-xs rounded-lg border transition-colors',
                    p === page ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 hover:bg-gray-50'
                  )}
                >
                  {p}
                </button>
              );
            })}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-2.5 py-1 text-xs rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
