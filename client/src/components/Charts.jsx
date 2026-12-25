import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PRIORITY_COLOR } from './ui';

const BRAND_PALETTE = [
  '#10B981',
  '#34D399',
  '#059669',
  '#6EE7B7',
  '#047857',
  '#14B8A6',
  '#2DD4BF',
  '#0D9488',
];

const STATUS_COLOR = {
  Pending: '#F59E0B',
  Approved: '#38BDF8',
  Assigned: '#818CF8',
  'In Progress': '#34D399',
  Resolved: '#10B981',
  Rejected: '#EF4444',
};

const AXIS_TICK = { fontSize: 11, fill: '#9CAFA4' };
const GRID_STROKE = '#26352D';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-xl border border-[#26352D] bg-[#1B2520] px-3.5 py-2.5 shadow-card-hover text-xs space-y-1.5">
      {label && <p className="font-semibold text-[#F3F7F4] border-b border-[#26352D] pb-1">{label}</p>}
      {payload.map((entry, index) => (
        <div key={`item-${index}`} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-[#9CAFA4]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
            {entry.name}:
          </span>
          <span className="font-semibold text-[#F3F7F4] tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

const Box = ({ children, height = 260, empty }) =>
  empty ? (
    <div style={{ height }} className="flex items-center justify-center text-xs text-[#9CAFA4]">
      No chart data available yet.
    </div>
  ) : (
    <div style={{ height, width: '100%' }} className="relative">
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );

export const CategoryChart = ({ data }) => (
  <Box height={280} empty={!data || !data.length}>
    <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 16, bottom: 0 }}>
      <CartesianGrid horizontal={false} stroke={GRID_STROKE} strokeDasharray="3 3" />
      <XAxis type="number" allowDecimals={false} tick={AXIS_TICK} axisLine={{ stroke: GRID_STROKE }} tickLine={false} />
      <YAxis
        type="category"
        dataKey="name"
        width={136}
        tick={{ fontSize: 11, fill: '#F3F7F4' }}
        axisLine={{ stroke: GRID_STROKE }}
        tickLine={false}
      />
      <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1B2520' }} />
      <Bar dataKey="value" name="Incidents" radius={[0, 5, 5, 0]} maxBarSize={22}>
        {(data || []).map((_, i) => (
          <Cell key={`cat-${i}`} fill={BRAND_PALETTE[i % BRAND_PALETTE.length]} />
        ))}
      </Bar>
    </BarChart>
  </Box>
);

export const StatusChart = ({ data }) => {
  const filtered = (data || []).filter((d) => d.value > 0);
  return (
    <Box height={260} empty={!filtered.length}>
      <PieChart>
        <Pie
          data={filtered}
          dataKey="value"
          nameKey="name"
          innerRadius={56}
          outerRadius={86}
          paddingAngle={3}
          stroke="#151D19"
          strokeWidth={2}
        >
          {filtered.map((d) => (
            <Cell key={d.name} fill={STATUS_COLOR[d.name] || '#64748B'} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: '#9CAFA4', paddingTop: 10 }}
        />
      </PieChart>
    </Box>
  );
};

export const PriorityChart = ({ data }) => {
  const filtered = (data || []).filter((d) => d.value > 0);
  return (
    <Box height={260} empty={!filtered.length}>
      <PieChart>
        <Pie
          data={filtered}
          dataKey="value"
          nameKey="name"
          innerRadius={48}
          outerRadius={82}
          paddingAngle={4}
          stroke="#151D19"
          strokeWidth={2}
        >
          {filtered.map((d) => (
            <Cell key={d.name} fill={PRIORITY_COLOR[d.name] || '#64748B'} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="bottom"
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 11, color: '#9CAFA4', paddingTop: 10 }}
        />
      </PieChart>
    </Box>
  );
};

export const MonthlyChart = ({ data }) => (
  <Box height={270} empty={!data || !data.length}>
    <LineChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
      <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="month" tick={AXIS_TICK} axisLine={{ stroke: GRID_STROKE }} tickLine={false} />
      <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} />
      <Legend
        verticalAlign="top"
        align="right"
        iconType="circle"
        iconSize={8}
        wrapperStyle={{ fontSize: 11, color: '#9CAFA4', paddingBottom: 8 }}
      />
      <Line
        type="monotone"
        dataKey="received"
        name="Received"
        stroke="#F59E0B"
        strokeWidth={2.25}
        dot={{ r: 3, fill: '#F59E0B', strokeWidth: 0 }}
        activeDot={{ r: 5 }}
      />
      <Line
        type="monotone"
        dataKey="resolved"
        name="Resolved"
        stroke="#10B981"
        strokeWidth={2.25}
        dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }}
        activeDot={{ r: 5 }}
      />
    </LineChart>
  </Box>
);

export const ResolvedPendingChart = ({ s }) => (
  <Box height={250} empty={!s}>
    <BarChart
      data={[
        { name: 'Resolved', value: s?.resolved || 0, fill: '#10B981' },
        { name: 'Pending Review', value: s?.pending || 0, fill: '#F59E0B' },
        { name: 'Active In-Field', value: s?.inProgress || 0, fill: '#38BDF8' },
      ]}
      margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
    >
      <CartesianGrid vertical={false} stroke={GRID_STROKE} strokeDasharray="3 3" />
      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#F3F7F4' }} axisLine={{ stroke: GRID_STROKE }} tickLine={false} />
      <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
      <Tooltip content={<CustomTooltip />} cursor={{ fill: '#1B2520' }} />
      <Bar dataKey="value" name="Incidents" radius={[6, 6, 0, 0]} maxBarSize={56}>
        {[0, 1, 2].map((i) => (
          <Cell key={`res-${i}`} fill={['#10B981', '#F59E0B', '#38BDF8'][i]} />
        ))}
      </Bar>
    </BarChart>
  </Box>
);
