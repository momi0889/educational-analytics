'use client';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface Props {
  data: { low: number; medium: number; high: number };
  height?: number;
}

const COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' };

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { name: string; value: number; payload: { percent: number } }[] }) => {
  if (!active || !payload?.length) return null;
  const { name, value, payload: p } = payload[0];
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2.5">
      <p className="text-xs font-semibold" style={{ color: COLORS[name.toLowerCase() as keyof typeof COLORS] }}>
        {name} Risk
      </p>
      <p className="text-sm font-bold text-gray-800">{value} students</p>
      <p className="text-xs text-gray-500">{(p.percent * 100).toFixed(1)}%</p>
    </div>
  );
};

const renderLabel = ({ name, percent }: { name: string; percent: number }) =>
  percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : '';

export default function RiskDistributionPie({ data, height = 260 }: Props) {
  const chartData = [
    { name: 'Low', value: data.low },
    { name: 'Medium', value: data.medium },
    { name: 'High', value: data.high }
  ].filter(d => d.value > 0);

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={3}
          dataKey="value"
          label={renderLabel}
          labelLine={false}
        >
          {chartData.map((entry) => (
            <Cell
              key={entry.name}
              fill={COLORS[entry.name.toLowerCase() as keyof typeof COLORS]}
              stroke="none"
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value, entry) => (
            <span style={{ color: COLORS[(entry.payload as unknown as { name: string }).name.toLowerCase() as keyof typeof COLORS], fontSize: 12 }}>
              {value} ({(entry.payload as { value: number }).value})
            </span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
