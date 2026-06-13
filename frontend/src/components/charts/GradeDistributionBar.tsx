'use client';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface DataPoint {
  range: string;
  count: number;
}

interface Props {
  grades: number[];
  height?: number;
}

const RANGE_COLORS = ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981'];

export default function GradeDistributionBar({ grades, height = 220 }: Props) {
  const ranges = [
    { range: '0-39', min: 0, max: 39 },
    { range: '40-54', min: 40, max: 54 },
    { range: '55-69', min: 55, max: 69 },
    { range: '70-84', min: 70, max: 84 },
    { range: '85-100', min: 85, max: 100 }
  ];

  const data: DataPoint[] = ranges.map(({ range, min, max }) => ({
    range,
    count: grades.filter((g) => g >= min && g <= max).length
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="range"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={{ stroke: '#e2e8f0' }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip
          formatter={(value: number) => [value, 'Students']}
          contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Students">
          {data.map((_, i) => (
            <rect key={i} fill={RANGE_COLORS[i]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
