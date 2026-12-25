import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, HardHat, ListChecks, Loader2, MapPin, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ComplaintsTable from '../../components/ComplaintsTable';
import { ErrorBox, Spinner, StatCard } from '../../components/ui';

export default function TeamDashboard() {
  const { user } = useAuth();
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setErr('');
    api
      .stats()
      .then(setS)
      .catch((e) => setErr(e.message || 'Unable to load crew statistics.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D19] border-[#26352D]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/25 bg-[#F59E0B]/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
            <HardHat className="h-3 w-3" />
            Field Crew Operations
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">
            Welcome, {user.name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-[#9CAFA4] max-w-xl">
            Manage prioritized field cleanup orders, inspect coordinates, and log task completion remarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/team/tasks" className="btn-primary text-xs px-3.5 py-2">
            <ListChecks className="h-3.5 w-3.5" />
            Assigned Tasks
          </Link>
          <Link to="/team/map" className="btn-outline text-xs px-3.5 py-2">
            <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
            Field Map
          </Link>
        </div>
      </div>

      {err ? (
        <ErrorBox message={err} onRetry={load} />
      ) : !s ? (
        <Spinner label="Loading crew summary…" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="Total Assigned"
            value={s.total}
            icon={ClipboardList}
            tone="bg-[#10B981]/10 text-[#34D399] border-[#10B981]/20"
          />
          <StatCard
            label="Active / In Progress"
            value={s.inProgress}
            icon={Loader2}
            tone="bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/20"
          />
          <StatCard
            label="Resolved"
            value={s.resolved}
            icon={CheckCircle2}
            tone="bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
          />
        </div>
      )}

      {/* Field Guidance */}
      <div className="card p-4 bg-[#1B2520]/60 border-[#26352D]">
        <div className="flex items-start gap-3">
          <div className="rounded-lg border border-[#10B981]/25 bg-[#10B981]/10 p-2 text-[#34D399] shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="space-y-0.5 text-xs">
            <p className="font-semibold text-[#F3F7F4]">Standard Field Workflow</p>
            <p className="text-[#9CAFA4] leading-relaxed">
              Mark tasks as &ldquo;In Progress&rdquo; upon arriving on-site, then log final cleanup remarks before setting status to &ldquo;Resolved&rdquo;.
            </p>
          </div>
        </div>
      </div>

      {/* Prioritized Tasks */}
      <ComplaintsTable
        title="Active Assigned Tasks"
        base="/team/tasks"
        fixed={{ statusIn: ['Assigned', 'In Progress'], sort: 'priority' }}
        hideFilters
        compact
      />
    </div>
  );
}
