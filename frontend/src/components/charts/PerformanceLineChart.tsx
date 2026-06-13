'use client';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';

interface DataPoint {
  month: string;
  avg: number;
  prediction?: number;
}

interface Props {
  data: DataPoint[];
  height?: number;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { color: string; name: string; value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2.5">
      <p className="text-xs font-semibold text-gray-600 mb-1.5">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="text-xs" style={{ color: p.color }}>
          {p.name}: <span className="font-bold">{p.value?.toFixed(1)}</span>
        </p>
      ))}
    </div>
  );
};

export default function PerformanceLineChart({ data, height = 260 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={{ stroke: '#e2e8f0' }}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => `${v}`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <ReferenceLine y={75} stroke="#10b981" strokeDasharray="4 2" label={{ value: 'Good', fontSize: 10, fill: '#10b981' }} />
        <ReferenceLine y={55} stroke="#f59e0b" strokeDasharray="4 2" label={{ value: 'Risk', fontSize: 10, fill: '#f59e0b' }} />
        <Line
          type="monotone"
          dataKey="avg"
          stroke="#6366f1"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 6 }}
          name="Avg Performance"
        />
        {data.some(d => d.prediction !== undefined) && (
          <Line
            type="monotone"
            dataKey="prediction"
            stroke="#a78bfa"
            strokeWidth={2}
            strokeDasharray="5 3"
            dot={{ r: 3, fill: '#a78bfa' }}
            name="Predicted"
          />
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
