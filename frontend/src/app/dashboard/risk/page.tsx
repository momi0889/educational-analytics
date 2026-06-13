'use client';
import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/Header';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { RiskBadge, TrendBadge } from '@/components/ui/RiskBadge';
import { riskAPI, lessonsAPI } from '@/lib/api';
import { AlertTriangle, RefreshCw, CalendarPlus, CheckCircle, Lightbulb, Users, TrendingDown, Clock } from 'lucide-react';
import clsx from 'clsx';

interface RiskEntry {
  student: {
    _id: string; firstName: string; lastName: string; fullName: string;
    studentId: string; group: string; year: number; status: string;
    assignedTeacher: string; recommendations: string[]; lastUpdated: string;
  };
  analytics: {
    avgGrade: number; attendanceRate: number; performanceIndex: number;
    riskLevel: string; totalGrades: number;
  };
  forecast: {
    gradeTrend: string; gradeSlope: number; nextGradePrediction: number; isAtRisk: boolean;
  };
}

interface StatusSummary {
  risk: number; needs_attention: number; declined: number; improved: number; stable: number;
}

export default function RiskPage() {
  const [data, setData] = useState<RiskEntry[]>([]);
  const [summary, setSummary] = useState<StatusSummary | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scheduling, setScheduling] = useState<string | null>(null);
  const [resolving, setResolving] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState('');

  const load = useCallback(async (statusFilter = filter) => {
    setLoading(true);
    try {
      const [riskRes, summaryRes] = await Promise.all([
        riskAPI.getRiskStudents(statusFilter ? { status: statusFilter } : {}),
        riskAPI.getSummary()
      ]);
      setData(riskRes.data.data);
      setTotal(riskRes.data.total);
      setSummary(summaryRes.data.data);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await riskAPI.refreshStatuses();
      setSuccessMsg(`Status refresh complete: ${JSON.stringify(res.data.summary)}`);
      setTimeout(() => setSuccessMsg(''), 4000);
      load();
    } finally { setRefreshing(false); }
  };

  const handleSchedule = async (studentId: string) => {
    setScheduling(studentId);
    try {
      await lessonsAPI.scheduleSingle({ studentId });
      setSuccessMsg('Extra lesson successfully scheduled!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setSuccessMsg(msg || 'Scheduling failed.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } finally { setScheduling(null); }
  };

  const handleResolve = async (studentId: string) => {
    setResolving(studentId);
    try {
      await riskAPI.resolve(studentId);
      setSuccessMsg('Student marked as stable.');
      setTimeout(() => setSuccessMsg(''), 3000);
      load();
    } finally { setResolving(null); }
  };

  const handleAutoScheduleAll = async () => {
    setRefreshing(true);
    try {
      const res = await lessonsAPI.autoSchedule();
      setSuccessMsg(res.data.message);
      setTimeout(() => setSuccessMsg(''), 5000);
    } finally { setRefreshing(false); }
  };

  const statusConfig: Record<string, { label: string; bg: string; text: string; border: string }> = {
    risk: { label: 'Risk', bg: 'bg-rose-50 dark:bg-rose-950/30', text: 'text-rose-700 dark:text-rose-400', border: 'border-rose-200 dark:border-rose-800' },
    needs_attention: { label: 'Needs Attention', bg: 'bg-amber-50 dark:bg-amber-950/30', text: 'text-amber-700 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
    declined: { label: 'Declined', bg: 'bg-orange-50 dark:bg-orange-950/30', text: 'text-orange-700 dark:text-orange-400', border: 'border-orange-200 dark:border-orange-800' },
  };

  return (
    <>
      <Header title="Risk Students" subtitle="At-risk detection, recommendations & intervention management" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-5">
          {/* Success message */}
          {successMsg && (
            <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 rounded-xl px-4 py-3 text-sm">
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
              {successMsg}
            </div>
          )}

          {/* Summary KPIs */}
          {summary && (
            <div className="grid grid-cols-5 gap-3">
              {[
                { key: 'risk', label: 'Risk', icon: AlertTriangle, color: 'text-rose-600', bg: 'bg-rose-50 dark:bg-rose-950/30', border: 'border-rose-100 dark:border-rose-800' },
                { key: 'needs_attention', label: 'Needs Attention', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-100 dark:border-amber-800' },
                { key: 'declined', label: 'Declined', icon: TrendingDown, color: 'text-orange-600', bg: 'bg-orange-50 dark:bg-orange-950/30', border: 'border-orange-100 dark:border-orange-800' },
                { key: 'improved', label: 'Improved', icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-100 dark:border-emerald-800' },
                { key: 'stable', label: 'Stable', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-100 dark:border-blue-800' },
              ].map(({ key, label, icon: Icon, color, bg, border }) => (
                <button
                  key={key}
                  onClick={() => { setFilter(filter === key ? '' : key); }}
                  className={clsx('card p-4 border text-left cursor-pointer transition-all hover:shadow-card-lg', bg, border,
                    filter === key && 'ring-2 ring-indigo-500'
                  )}
                >
                  <Icon className={clsx('w-4 h-4 mb-2', color)} />
                  <p className={clsx('text-2xl font-bold', color)}>{summary[key as keyof StatusSummary]}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">{label}</p>
                </button>
              ))}
            </div>
          )}

          {/* Action bar */}
          <div className="flex items-center justify-between">
            <h2 className="page-title">
              {filter ? `${statusConfig[filter]?.label || filter} Students` : 'At-Risk & Intervention List'}
              <span className="ml-2 text-base font-normal text-gray-400">({total})</span>
            </h2>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm" onClick={handleRefresh} disabled={refreshing}>
                <RefreshCw className={clsx('w-4 h-4', refreshing && 'animate-spin')} />
                Refresh Statuses
              </button>
              <button className="btn-primary text-sm" onClick={handleAutoScheduleAll} disabled={refreshing}>
                <CalendarPlus className="w-4 h-4" />
                Auto-Schedule All
              </button>
            </div>
          </div>

          {/* Risk student cards */}
          {loading ? <LoadingSpinner text="Loading risk analysis..." /> : data.length === 0 ? (
            <div className="card p-12 text-center">
              <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
              <p className="text-lg font-semibold text-gray-700 dark:text-slate-300">No students in this category</p>
              <p className="text-sm text-gray-400 dark:text-slate-500 mt-1">All students are performing within acceptable ranges.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {data.map(({ student, analytics, forecast }) => {
                const sc = statusConfig[student.status] || statusConfig.risk;
                return (
                  <div key={student._id} className={clsx('card border overflow-hidden', sc.border)}>
                    {/* Card header */}
                    <div className={clsx('px-4 py-3 flex items-center justify-between', sc.bg)}>
                      <div className="flex items-center gap-3">
                        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg', sc.bg, sc.text, 'border', sc.border)}>
                          {student.firstName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-slate-100">{student.fullName}</p>
                          <p className="text-xs text-gray-500 dark:text-slate-400">{student.studentId} · {student.group} · Year {student.year}</p>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <RiskBadge level={analytics.riskLevel as 'low' | 'medium' | 'high'} />
                        <TrendBadge trend={forecast.gradeTrend as 'improving' | 'declining' | 'stable'} />
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="px-4 py-3 grid grid-cols-3 gap-3 border-b border-gray-50 dark:border-slate-700/50">
                      {[
                        { label: 'Avg Grade', value: analytics.avgGrade.toFixed(1), color: analytics.avgGrade >= 65 ? 'text-emerald-600' : 'text-rose-600' },
                        { label: 'Attendance', value: `${analytics.attendanceRate.toFixed(1)}%`, color: analytics.attendanceRate >= 70 ? 'text-emerald-600' : 'text-rose-600' },
                        { label: 'Performance', value: analytics.performanceIndex.toFixed(1), color: analytics.performanceIndex >= 65 ? 'text-emerald-600' : 'text-rose-600' },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="bg-gray-50 dark:bg-slate-900/50 rounded-lg p-2 text-center">
                          <p className="text-[10px] text-gray-400 dark:text-slate-500">{label}</p>
                          <p className={clsx('text-lg font-bold', color)}>{value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Teacher + next prediction */}
                    <div className="px-4 py-2 flex items-center justify-between text-xs text-gray-500 dark:text-slate-400 border-b border-gray-50 dark:border-slate-700/50">
                      <span>Teacher: <span className="font-medium text-gray-700 dark:text-slate-300">{student.assignedTeacher || 'Unassigned'}</span></span>
                      <span>Predicted next: <span className={clsx('font-bold', forecast.nextGradePrediction >= 55 ? 'text-emerald-600' : 'text-rose-600')}>{forecast.nextGradePrediction.toFixed(1)}</span></span>
                    </div>

                    {/* Recommendations */}
                    {student.recommendations?.length > 0 && (
                      <div className="px-4 py-3 border-b border-gray-50 dark:border-slate-700/50">
                        <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 flex items-center gap-1 mb-2">
                          <Lightbulb className="w-3 h-3" /> Recommendations
                        </p>
                        <ul className="space-y-1">
                          {student.recommendations.slice(0, 3).map((rec, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-gray-600 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="px-4 py-3 flex gap-2">
                      <button
                        onClick={() => handleSchedule(student._id)}
                        disabled={scheduling === student._id}
                        className="btn-primary text-xs flex-1 justify-center"
                      >
                        <CalendarPlus className="w-3.5 h-3.5" />
                        {scheduling === student._id ? 'Scheduling...' : 'Schedule Lesson'}
                      </button>
                      <button
                        onClick={() => handleResolve(student._id)}
                        disabled={resolving === student._id}
                        className="btn-secondary text-xs px-3 justify-center"
                        title="Mark as stable"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
