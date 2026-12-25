import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  MapPin,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import { api } from '../../services/api';
import MapView from '../../components/MapView';
import ComplaintsTable from '../../components/ComplaintsTable';
import {
  CategoryChart,
  MonthlyChart,
  PriorityChart,
  ResolvedPendingChart,
  StatusChart,
} from '../../components/Charts';
import { Card, DataTable, ErrorBox, Spinner, StatCard } from '../../components/ui';

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  const [pts, setPts] = useState([]);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setErr('');
    setS(null);
    Promise.all([api.stats(), api.complaints({ pageSize: 10000 })])
      .then(([statsRes, listRes]) => {
        setS(statsRes);
        setPts(listRes.items);
      })
      .catch((e) => setErr(e.message || 'Unable to load operations overview.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (err) {
    return <ErrorBox message={err} onRetry={load} />;
  }

  if (!s) {
    return <Spinner label="Loading operations center…" />;
  }

  return (
    <div className="space-y-6">
      {/* Header & Quick Operations */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#26352D] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#34D399] bg-[#10B981]/10 px-2.5 py-0.5 rounded-full border border-[#10B981]/25 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            Live Telemetry
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">
            Operations Overview
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
            Citywide incident monitoring, priority triage, and collection crew dispatch metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/complaints" className="btn-primary text-xs px-3.5 py-2">
            <ClipboardList className="h-3.5 w-3.5" />
            Manage Complaints
          </Link>
          <Link to="/admin/map" className="btn-outline text-xs px-3.5 py-2">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            Live Map
          </Link>
          <Link to="/admin/teams" className="btn-outline text-xs px-3.5 py-2">
            <Truck className="h-3.5 w-3.5 text-[#10B981]" />
            Teams
          </Link>
          <Link to="/admin/analytics" className="btn-outline text-xs px-3.5 py-2">
            <BarChart3 className="h-3.5 w-3.5 text-[#10B981]" />
            Analytics
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Incidents"
          value={s.total}
          icon={ClipboardList}
          tone="bg-[#10B981]/10 text-[#34D399] border-[#10B981]/20"
        />
        <StatCard
          label="Pending Triage"
          value={s.pending}
          icon={Clock}
          tone="bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/20"
        />
        <StatCard
          label="In Progress"
          value={s.inProgress}
          icon={Loader2}
          tone="bg-sky-500/10 text-sky-300 border-sky-500/20"
        />
        <StatCard
          label="Resolved Incidents"
          value={s.resolved}
          icon={CheckCircle2}
          tone="bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
        />
        <StatCard
          label="Geocoded Locations"
          value={pts.length}
          icon={MapPin}
          tone="bg-[#1B2520] text-[#9CAFA4] border-[#26352D]"
        />
        <StatCard
          label="Collection Fleets"
          value={s.teamsTotal}
          icon={Truck}
          tone="bg-[#1B2520] text-[#9CAFA4] border-[#26352D]"
        />
        <StatCard
          label="Available Crews"
          value={s.teamsActive}
          icon={UserCheck}
          tone="bg-[#10B981]/10 text-[#34D399] border-[#10B981]/20"
        />
        <StatCard
          label="Registered Citizens"
          value={s.citizensTotal}
          icon={Users}
          tone="bg-[#1B2520] text-[#9CAFA4] border-[#26352D]"
        />
      </div>

      {/* Map + Team Performance Overview */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card
          title="Geospatial Distribution"
          subtitle="Live plotted incident sites colored by priority"
          action={
            <Link to="/admin/map" className="inline-flex items-center gap-1 text-xs font-medium text-[#34D399] hover:underline">
              Full map <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
          className="lg:col-span-3"
        >
          <MapView markers={pts} height={340} detailBase="/admin/complaints" />
        </Card>

        <Card
          title="Team Performance"
          subtitle={`Average turnaround: ${s.avgDays} days`}
          action={
            <Link to="/admin/teams" className="inline-flex items-center gap-1 text-xs font-medium text-[#34D399] hover:underline">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
          className="lg:col-span-2 [&>div]:p-0 overflow-hidden"
        >
          <DataTable
            rows={(s.teamPerformance || []).map((t) => ({ ...t, id: t.team }))}
            columns={[
              {
                key: 'team',
                label: 'Crew',
                render: (t) => <span className="font-medium text-xs text-[#F3F7F4]">{t.team}</span>,
              },
              {
                key: 'resolved',
                label: 'Resolved',
                render: (t) => (
                  <span className="font-mono text-xs text-[#9CAFA4] tabular-nums">
                    {t.resolved}/{t.assigned}
                  </span>
                ),
              },
              {
                key: 'rate',
                label: 'Rate',
                render: (t) => (
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-14 overflow-hidden rounded-full bg-[#1B2520]">
                      <div
                        className="h-full rounded-full bg-[#10B981]"
                        style={{ width: `${Math.min(100, Math.max(0, t.rate))}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] font-medium text-[#34D399] tabular-nums">
                      {t.rate}%
                    </span>
                  </div>
                ),
              },
            ]}
          />
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Incidents by Category">
          <CategoryChart data={s.byCategory} />
        </Card>

        <Card title="Status Distribution">
          <StatusChart data={s.byStatus} />
        </Card>

        <Card title="Monthly Incident Volume">
          <MonthlyChart data={s.monthly} />
        </Card>

        <Card title="Priority Breakdown">
          <PriorityChart data={s.byPriority} />
        </Card>

        <Card title="Resolution vs. Active Backlog" className="lg:col-span-2">
          <ResolvedPendingChart s={s} />
        </Card>
      </div>

      {/* Recent Complaints */}
      <ComplaintsTable
        title="Recent Complaints"
        base="/admin/complaints"
        hideFilters
        compact
      />
    </div>
  );
}
