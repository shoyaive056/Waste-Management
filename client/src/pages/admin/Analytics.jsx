import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, ClipboardList, Clock, Download, Timer } from 'lucide-react';
import { api } from '../../services/api';
import { CategoryChart, MonthlyChart, PriorityChart, StatusChart } from '../../components/Charts';
import { Card, DataTable, ErrorBox, Spinner, StatCard, useToast } from '../../components/ui';

export default function Analytics() {
  const toast = useToast();
  const [range, setRange] = useState({ from: '', to: '' });
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setErr('');
    setS(null);
    api
      .stats(range)
      .then(setS)
      .catch((e) => setErr(e.message || 'Unable to load analytics data.'));
  }, [range]);

  useEffect(() => {
    load();
  }, [load]);

  const exportCsv = () => {
    if (!s) return;
    const rows = [
      ['Team Performance Summary'],
      ['Team', 'Assigned', 'Resolved', 'Resolution Rate (%)'],
      ...s.teamPerformance.map((t) => [t.team, t.assigned, t.resolved, `${t.rate}%`]),
      [],
      ['Incidents by Category'],
      ['Category', 'Count'],
      ...s.byCategory.map((c) => [c.name, c.value]),
      [],
      ['Monthly Performance Trend'],
      ['Month', 'Received', 'Resolved'],
      ...s.monthly.map((m) => [m.month, m.received, m.resolved]),
    ];

    const csv = rows
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `swms-operations-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    toast('Operational report exported to CSV');
  };

  return (
    <div className="space-y-6">
      {/* Header & Date Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#26352D] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">
            Analytics & Reports
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
            Historical volume, category breakdown, turnaround duration, and fleet metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#26352D] bg-[#151D19] p-1.5 text-xs">
            <span className="font-medium text-[#9CAFA4] px-2 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#10B981]" />
              Range:
            </span>
            <input
              type="date"
              className="rounded-lg border border-[#26352D] bg-[#101614] px-2.5 py-1 text-xs text-[#F3F7F4] focus:outline-none focus:border-[#10B981]"
              value={range.from}
              onChange={(e) => setRange({ ...range, from: e.target.value })}
              aria-label="Start Date"
            />
            <span className="text-[#9CAFA4]">to</span>
            <input
              type="date"
              className="rounded-lg border border-[#26352D] bg-[#101614] px-2.5 py-1 text-xs text-[#F3F7F4] focus:outline-none focus:border-[#10B981]"
              value={range.to}
              onChange={(e) => setRange({ ...range, to: e.target.value })}
              aria-label="End Date"
            />
          </div>

          <button className="btn-outline text-xs" disabled={!s} onClick={exportCsv}>
            <Download className="h-3.5 w-3.5 text-[#10B981]" />
            Export CSV
          </button>
        </div>
      </div>

      {err ? (
        <ErrorBox message={err} onRetry={load} />
      ) : !s ? (
        <Spinner label="Computing analytics…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Incidents Received"
              value={s.total}
              icon={ClipboardList}
              tone="bg-[#10B981]/10 text-[#34D399] border-[#10B981]/20"
            />
            <StatCard
              label="Resolved & Cleared"
              value={s.resolved}
              icon={CheckCircle2}
              tone="bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
            />
            <StatCard
              label="Pending Backlog"
              value={s.pending}
              icon={Clock}
              tone="bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/20"
            />
            <StatCard
              label="Avg. Resolution (Days)"
              value={s.avgDays}
              icon={Timer}
              tone="bg-sky-500/10 text-sky-300 border-sky-500/20"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Incidents by Category">
              <CategoryChart data={s.byCategory} />
            </Card>

            <Card title="Priority Distribution">
              <PriorityChart data={s.byPriority} />
            </Card>

            <Card title="Monthly Inflow & Resolution">
              <MonthlyChart data={s.monthly} />
            </Card>

            <Card title="Status Distribution">
              <StatusChart data={s.byStatus} />
            </Card>
          </div>

          <Card title="Collection Crew Performance" className="[&>div]:p-0 overflow-hidden">
            <DataTable
              rows={s.teamPerformance.map((t) => ({ ...t, id: t.team }))}
              columns={[
                {
                  key: 'team',
                  label: 'Collection Crew',
                  render: (t) => <span className="font-medium text-[#F3F7F4]">{t.team}</span>,
                },
                {
                  key: 'assigned',
                  label: 'Assigned Orders',
                  render: (t) => <span className="text-[#9CAFA4] tabular-nums">{t.assigned}</span>,
                },
                {
                  key: 'resolved',
                  label: 'Resolved',
                  render: (t) => <span className="text-[#34D399] font-medium tabular-nums">{t.resolved}</span>,
                },
                {
                  key: 'rate',
                  label: 'Resolution Rate',
                  render: (t) => (
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-[#1B2520]">
                        <div
                          className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(0, t.rate))}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-medium text-[#F3F7F4] tabular-nums">
                        {t.rate}%
                      </span>
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </>
      )}
    </div>
  );
}
