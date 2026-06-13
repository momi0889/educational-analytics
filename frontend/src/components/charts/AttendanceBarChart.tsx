'use client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

interface DataPoint {
  subject: string;
  avg: number;
}

interface Props {
  data: DataPoint[];
  height?: number;
}

const getColor = (value: number) => {
  if (value >= 75) return '#10b981';
  if (value >= 55) return '#f59e0b';
  return '#ef4444';
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2">
      <p className="text-xs font-semibold text-gray-700">{label}</p>
      <p className="text-sm font-bold" style={{ color: getColor(payload[0].value) }}>
        {payload[0].value.toFixed(1)} / 100
      </p>
    </div>
  );
};

export default function AttendanceBarChart({ data, height = 240 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 30 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="subject"
          tick={{ fontSize: 10, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={{ stroke: '#e2e8f0' }}
          angle={-25}
          textAnchor="end"
          interval={0}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="avg" radius={[6, 6, 0, 0]} name="Avg Grade">
          {data.map((entry, i) => (
            <Cell key={i} fill={getColor(entry.avg)} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
