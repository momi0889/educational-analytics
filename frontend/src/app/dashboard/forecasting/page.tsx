'use client';
import { useState, useEffect, useCallback } from 'react';
import Header from '@/components/layout/Header';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { TrendBadge, RiskBadge } from '@/components/ui/RiskBadge';
import PerformanceLineChart from '@/components/charts/PerformanceLineChart';
import { analyticsAPI } from '@/lib/api';
import { SystemForecast, ForecastData } from '@/types';
import { AlertTriangle, TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';
import clsx from 'clsx';

export default function ForecastingPage() {
  const [forecast, setForecast] = useState<SystemForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ForecastData | null>(null);
  const [activeTab, setActiveTab] = useState<'at-risk' | 'improving' | 'declining' | 'all'>('at-risk');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await analyticsAPI.getForecast();
      setForecast(res.data.data);
    } catch { /* noop */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = (() => {
    if (!forecast) return [];
    switch (activeTab) {
      case 'at-risk': return forecast.forecasts.filter(f => f.isAtRisk);
      case 'improving': return forecast.forecasts.filter(f => f.gradeTrend === 'improving');
      case 'declining': return forecast.forecasts.filter(f => f.gradeTrend === 'declining');
      default: return forecast.forecasts;
    }
  })();

  const buildTrendChart = (f: ForecastData) => {
    const history = f.gradeHistory.map((v, i) => ({ month: `T${i + 1}`, avg: v }));
    if (f.nextGradePrediction) {
      history.push({ month: 'Pred', avg: f.nextGradePrediction });
    }
    return history.slice(-8);
  };

  return (
    <>
      <Header title="Forecasting" subtitle="Predictive analytics and at-risk student detection" />
      <main className="pt-16 px-6 pb-8">
        <div className="mt-6 space-y-6">
          {loading ? <LoadingSpinner text="Running forecasting models..." /> : !forecast ? (
            <div className="card p-12 text-center text-gray-400">No forecast data available.</div>
          ) : (
            <>
              {/* Model info banner */}
              <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 flex items-start gap-3">
                <Info className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-indigo-700">
                  <span className="font-semibold">Forecasting Model:</span> Linear regression on grade history + moving average trend detection.
                  At-risk flags are raised when grade trend is declining, recent average &lt;55, or attendance rate &lt;60%.
                </div>
              </div>

              {/* Summary KPIs */}
              <div className="grid grid-cols-4 gap-4">
                {[
                  { label: 'At-Risk Students', value: forecast.summary.atRiskCount, icon: AlertTriangle, color: 'rose', desc: 'Requires intervention' },
                  { label: 'Improving Trend', value: forecast.summary.improvingCount, icon: TrendingUp, color: 'emerald', desc: 'Grade trend ↑' },
                  { label: 'Declining Trend', value: forecast.summary.decliningCount, icon: TrendingDown, color: 'amber', desc: 'Grade trend ↓' },
                  { label: 'Stable', value: forecast.summary.stableCount, icon: Minus, color: 'blue', desc: 'No significant change' },
                ].map(({ label, value, icon: Icon, color, desc }) => (
                  <div key={label} className={clsx('card p-5 border',
                    color === 'rose' ? 'bg-rose-50 border-rose-100' :
                    color === 'emerald' ? 'bg-emerald-50 border-emerald-100' :
                    color === 'amber' ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'
                  )}>
                    <div className={clsx('flex items-center gap-2 mb-2',
                      color === 'rose' ? 'text-rose-600' : color === 'emerald' ? 'text-emerald-600' :
                      color === 'amber' ? 'text-amber-600' : 'text-blue-600'
                    )}>
                      <Icon className="w-4 h-4" />
                      <span className="text-xs font-medium text-gray-500">{label}</span>
                    </div>
                    <p className={clsx('text-4xl font-bold',
                      color === 'rose' ? 'text-rose-600' : color === 'emerald' ? 'text-emerald-600' :
                      color === 'amber' ? 'text-amber-600' : 'text-blue-600'
                    )}>{value}</p>
                    <p className="text-xs text-gray-400 mt-1">{desc}</p>
                  </div>
                ))}
              </div>

              {/* Tabs */}
              <div>
                <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
                  {[
                    { key: 'at-risk', label: `At-Risk (${forecast.summary.atRiskCount})` },
                    { key: 'improving', label: `Improving (${forecast.summary.improvingCount})` },
                    { key: 'declining', label: `Declining (${forecast.summary.decliningCount})` },
                    { key: 'all', label: `All (${forecast.summary.total})` },
                  ].map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => { setActiveTab(key as typeof activeTab); setSelected(null); }}
                      className={clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                        activeTab === key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Student forecast cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.length === 0 ? (
                  <div className="col-span-3 card p-10 text-center text-gray-400">No students in this category</div>
                ) : filtered.map(f => (
                  <div
                    key={f.studentId}
                    onClick={() => setSelected(selected?.studentId === f.studentId ? null : f)}
                    className={clsx('card p-4 cursor-pointer transition-all hover:shadow-card-lg',
                      selected?.studentId === f.studentId ? 'ring-2 ring-indigo-500' : ''
                    )}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{f.student?.fullName || f.student?.firstName || 'Student'}</p>
                        <p className="text-xs text-gray-400">{f.student?.studentId} · {f.student?.group}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <TrendBadge trend={f.gradeTrend} />
                        {f.isAtRisk && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-200 rounded-full text-[10px] font-semibold">
                            <AlertTriangle className="w-3 h-3" /> AT RISK
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <div className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">Predicted</p>
                        <p className={clsx('text-lg font-bold',
                          f.nextGradePrediction >= 75 ? 'text-emerald-600' :
                          f.nextGradePrediction >= 55 ? 'text-amber-600' : 'text-rose-600'
                        )}>{f.nextGradePrediction.toFixed(1)}</p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">Slope</p>
                        <p className={clsx('text-lg font-bold',
                          f.gradeSlope > 0 ? 'text-emerald-600' : f.gradeSlope < 0 ? 'text-rose-600' : 'text-gray-600'
                        )}>
                          {f.gradeSlope > 0 ? '+' : ''}{f.gradeSlope.toFixed(2)}
                        </p>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-[10px] text-gray-400">Confidence</p>
                        <p className="text-lg font-bold text-gray-700">{f.confidenceScore}%</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Att. trend: <TrendBadge trend={f.attendanceTrend} /></span>
                      <span className="text-gray-400">{f.gradeHistory.length} records</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Detail panel for selected student */}
              {selected && (
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="section-title">Forecast Detail — {selected.student?.fullName}</h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Linear regression slope: {selected.gradeSlope > 0 ? '+' : ''}{selected.gradeSlope} per period · R² confidence: {selected.confidenceScore}%
                      </p>
                    </div>
                    <button onClick={() => setSelected(null)} className="text-sm text-gray-400 hover:text-gray-600">✕</button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-3">Grade History + Prediction</p>
                      {selected.gradeHistory.length > 0
                        ? <PerformanceLineChart data={buildTrendChart(selected)} height={200} />
                        : <div className="h-48 flex items-center justify-center text-gray-300 text-sm">Not enough data</div>}
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-gray-500">Risk Assessment</p>
                      <div className={clsx('rounded-xl p-4 border',
                        selected.isAtRisk ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'
                      )}>
                        <p className={clsx('text-sm font-semibold mb-2', selected.isAtRisk ? 'text-rose-700' : 'text-emerald-700')}>
                          {selected.isAtRisk ? '⚠ Student is At-Risk' : '✓ Student is On Track'}
                        </p>
                        <ul className="space-y-1 text-xs text-gray-600">
                          <li>Grade trend: <strong>{selected.gradeTrend}</strong></li>
                          <li>Attendance trend: <strong>{selected.attendanceTrend}</strong></li>
                          <li>Next grade prediction: <strong>{selected.nextGradePrediction.toFixed(1)}</strong></li>
                          <li>Total grade records: <strong>{selected.gradeHistory.length}</strong></li>
                        </ul>
                      </div>
                      {selected.isAtRisk && (
                        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                          <p className="text-xs font-semibold text-amber-700 mb-1">Recommended Actions</p>
                          <ul className="text-xs text-amber-600 space-y-0.5 list-disc list-inside">
                            <li>Schedule individual tutoring sessions</li>
                            <li>Review attendance patterns with student</li>
                            <li>Provide additional learning resources</li>
                            <li>Monitor progress weekly</li>
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
