'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import KPICard from '@/components/ui/KPICard';
import PerformanceLineChart from '@/components/charts/PerformanceLineChart';
import RiskDistributionPie from '@/components/charts/RiskDistributionPie';
import AttendanceBarChart from '@/components/charts/AttendanceBarChart';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { analyticsAPI } from '@/lib/api';
import { KPIs } from '@/types';
import { performanceTrend, attendanceBySubject } from '@/data';
import { Users, TrendingUp, AlertTriangle, CheckCircle, BookOpen, Award } from 'lucide-react';

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsAPI.getKPIs()
      .then(r => setKpis(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const trendData = performanceTrend.map(d => ({ month: d.month.slice(0, 3), avg: d.avg }));
  const attData   = attendanceBySubject.map(d => ({ subject: d.subject, avg: d.rate }));

  return (
    <>
      <Header title="Dashboard Overview" subtitle="Educational Analytics & Decision Support System" />
      <main className="pt-16 px-6 pb-8">
        {loading ? (
          <LoadingSpinner text="Loading dashboard..." />
        ) : (
          <div className="space-y-6 mt-6">
            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
              <KPICard title="Total Students"   value={kpis?.totalStudents ?? 0}                          subtitle="Active enrollment"       icon={Users}         color="indigo" />
              <KPICard title="Avg Performance"  value={`${kpis?.avgPerformance?.toFixed(1) ?? 0}%`}       subtitle="Performance index"       icon={TrendingUp}    color="emerald"
                trend={kpis && kpis.avgPerformance >= 65 ? 'up' : 'down'}
                trendValue={kpis && kpis.avgPerformance >= 65 ? 'On track' : 'Needs attention'} />
              <KPICard title="Avg Attendance"   value={`${kpis?.avgAttendance?.toFixed(1) ?? 0}%`}        subtitle="Attendance rate"         icon={BookOpen}      color="blue" />
              <KPICard title="At-Risk Students" value={kpis?.atRiskCount ?? 0}                            subtitle="Requires intervention"   icon={AlertTriangle} color="rose"
                trend={kpis && kpis.atRiskCount > 500 ? 'down' : 'neutral'}
                trendValue={`${kpis?.riskDistribution?.high ?? 0} high risk`} />
              <KPICard title="Improving"        value={kpis?.improvingCount ?? 0}                         subtitle="Positive trend"          icon={CheckCircle}   color="emerald" trend="up" trendValue="Grade trend ↑" />
              <KPICard title="Top Performers"   value={kpis?.riskDistribution?.low ?? 0}                  subtitle="Low risk students"       icon={Award}         color="violet" />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="card p-5 lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title">Performance Trend</h2>
                  <span className="text-xs text-gray-400">Last 12 months</span>
                </div>
                <PerformanceLineChart data={trendData} height={240} />
              </div>

              <div className="card p-5">
                <h2 className="section-title mb-4">Risk Distribution</h2>
                {kpis ? (
                  <RiskDistributionPie data={kpis.riskDistribution} height={240} />
                ) : (
                  <div className="h-60 flex items-center justify-center text-gray-300 text-sm">No data</div>
                )}
              </div>
            </div>

            {/* Attendance + Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="card p-5 lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="section-title">Attendance Overview</h2>
                  <span className="text-xs text-gray-400">Last 6 months</span>
                </div>
                <AttendanceBarChart data={attData} height={200} />

              </div>

              <div className="card p-5">
                <h2 className="section-title mb-4">System Summary</h2>
                <div className="space-y-3">
                  {[
                    { label: 'Total Students',   value: kpis?.totalStudents?.toLocaleString() ?? '—' },
                    { label: 'At-Risk Count',     value: kpis?.atRiskCount?.toLocaleString() ?? '—' },
                    { label: 'Improving Count',   value: kpis?.improvingCount?.toLocaleString() ?? '—' },
                    { label: 'Declining Count',   value: kpis?.decliningCount?.toLocaleString() ?? '—' },
                    { label: 'High Risk',         value: kpis?.riskDistribution?.high?.toLocaleString() ?? '—' },
                    { label: 'Medium Risk',       value: kpis?.riskDistribution?.medium?.toLocaleString() ?? '—' },
                    { label: 'Low Risk',          value: kpis?.riskDistribution?.low?.toLocaleString() ?? '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-sm text-gray-500">{label}</span>
                      <span className="text-sm font-semibold text-gray-800">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
