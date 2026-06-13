'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { RiskBadge } from '@/components/ui/RiskBadge';
import RiskDistributionPie from '@/components/charts/RiskDistributionPie';
import PerformanceLineChart from '@/components/charts/PerformanceLineChart';
import { analyticsAPI } from '@/lib/api';
import { KPIs } from '@/types';
import { performanceTrend, top25, deptSummary, subjectData } from '@/data';
import { BarChart3, Award, Users, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

const ScoreBar = ({ value }: { value: number }) => {
  const color = value >= 75 ? 'bg-emerald-500' : value >= 55 ? 'bg-amber-500' : 'bg-rose-500';
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full', color)} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
      <span className="text-sm font-medium text-gray-700 w-10">{value.toFixed(1)}</span>
    </div>
  );
};

export default function AnalyticsPage() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getKPIs()
      .then(r => setKpis(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const trendData = performanceTrend.map(d => ({ month: d.month.slice(0, 3), avg: d.avg }));

  return (
    <>
      <Header title="Analytics" subtitle="Comprehensive performance indicators and metrics" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-6">
          {loading ? <LoadingSpinner text="Loading analytics..." /> : (
            <>
              {/* System KPIs */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { icon: Users,      label: 'Total Students',        value: kpis?.totalStudents?.toLocaleString() ?? '—', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { icon: TrendingUp, label: 'Avg Performance Index',  value: `${kpis?.avgPerformance?.toFixed(1) ?? '—'}%`, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { icon: BarChart3,  label: 'Avg Attendance',         value: `${kpis?.avgAttendance?.toFixed(1) ?? '—'}%`,  color: 'text-blue-600',   bg: 'bg-blue-50'   },
                  { icon: Award,      label: 'High Performers',        value: kpis?.riskDistribution?.low?.toLocaleString() ?? '—', color: 'text-violet-600', bg: 'bg-violet-50' },
                ].map(({ icon: Icon, label, value, color, bg }) => (
                  <div key={label} className={clsx('card p-5', bg)}>
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={clsx('w-4 h-4', color)} />
                      <span className="text-xs font-medium text-gray-500">{label}</span>
                    </div>
                    <p className={clsx('text-3xl font-bold', color)}>{value}</p>
                  </div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid grid-cols-3 gap-4">
                <div className="card p-5 col-span-2">
                  <h2 className="section-title mb-4">System Performance Trend</h2>
                  <PerformanceLineChart data={trendData} height={220} />
                </div>
                <div className="card p-5">
                  <h2 className="section-title mb-4">Risk Distribution</h2>
                  {kpis && <RiskDistributionPie data={kpis.riskDistribution} height={180} />}
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    {(['low', 'medium', 'high'] as const).map(l => (
                      <div key={l} className="bg-gray-50 rounded-lg p-2">
                        <RiskBadge level={l} showLabel={false} size="sm" />
                        <p className="text-lg font-bold text-gray-800 mt-1">{kpis?.riskDistribution?.[l] ?? 0}</p>
                        <p className="text-[10px] text-gray-400 capitalize">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Department Summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="card p-5">
                  <h2 className="section-title mb-4">Department Overview</h2>
                  <div className="space-y-3">
                    {deptSummary.map(dept => (
                      <div key={dept.dept} className="flex items-center gap-3">
                        <div className="w-12 text-xs font-bold text-indigo-700 bg-indigo-50 rounded-lg px-2 py-1 text-center">{dept.dept}</div>
                        <div className="flex-1">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>{dept.name}</span>
                            <span>{dept.total.toLocaleString()} students</span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(dept.total / 2000) * 100}%` }} />
                          </div>
                        </div>
                        <div className="text-right text-xs">
                          <p className="font-semibold text-emerald-600">{dept.avgGrade.toFixed(1)}</p>
                          <p className="text-gray-400">avg</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card p-5">
                  <h2 className="section-title mb-4">Average Grade by Subject</h2>
                  <div className="space-y-3">
                    {subjectData.map(s => (
                      <div key={s.subject} className="flex items-center gap-3">
                        <span className="text-xs text-gray-600 w-32 truncate">{s.subject}</span>
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={clsx('h-full rounded-full', s.spring25 >= 75 ? 'bg-emerald-500' : s.spring25 >= 60 ? 'bg-amber-500' : 'bg-rose-500')}
                            style={{ width: `${s.spring25}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-gray-700 w-10 text-right">{s.spring25.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Performers Table */}
              <div className="card overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
                  <h2 className="section-title">Top Student Rankings</h2>
                  <span className="text-xs text-gray-400">Top 25 performers</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        {['Rank', 'Student', 'Group', 'Avg Grade', 'Attendance', 'Performance Index', 'Risk'].map(h => (
                          <th key={h} className="table-header">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {top25.map((s) => (
                        <tr key={s.rank} className="hover:bg-indigo-50/30 transition-colors">
                          <td className="table-cell">
                            <span className={clsx(
                              'inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-bold',
                              s.rank === 1 ? 'bg-amber-100 text-amber-700' :
                              s.rank === 2 ? 'bg-gray-200 text-gray-600' :
                              s.rank === 3 ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                            )}>
                              {s.rank}
                            </span>
                          </td>
                          <td className="table-cell">
                            <p className="font-medium text-gray-900 text-sm">{s.name}</p>
                            <p className="text-xs text-gray-400">{s.group}</p>
                          </td>
                          <td className="table-cell">
                            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium">{s.group}</span>
                          </td>
                          <td className="table-cell"><ScoreBar value={s.avgGrade} /></td>
                          <td className="table-cell"><ScoreBar value={s.att} /></td>
                          <td className="table-cell"><ScoreBar value={s.pi} /></td>
                          <td className="table-cell"><RiskBadge level="low" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </>
  );
}
