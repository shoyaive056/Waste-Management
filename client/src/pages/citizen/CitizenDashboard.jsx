import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Bell, CheckCircle2, ClipboardList, Clock, FilePlus2, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import ComplaintsTable from '../../components/ComplaintsTable';
import { Card, ErrorBox, Spinner, StatCard, fmtDateTime } from '../../components/ui';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [s, setS] = useState(null);
  const [notes, setNotes] = useState([]);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setErr('');
    Promise.all([api.stats(), api.notifications()])
      .then(([statsRes, notesRes]) => {
        setS(statsRes);
        setNotes(notesRes.slice(0, 5));
      })
      .catch((e) => setErr(e.message || 'Unable to load dashboard data.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#151D19] border-[#26352D]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#34D399]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            Citizen Portal
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">
            Welcome, {user.name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-[#9CAFA4] max-w-xl">
            Submit waste complaints with location coordinates, follow dispatch updates, and track cleanup resolution.
          </p>
        </div>

        <Link to="/citizen/submit" className="btn-primary px-4 py-2.5 text-xs sm:text-sm shrink-0 self-start sm:self-auto">
          <FilePlus2 className="h-4 w-4" />
          Report Waste
        </Link>
      </div>

      {err ? (
        <ErrorBox message={err} onRetry={load} />
      ) : !s ? (
        <Spinner label="Loading your summary…" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Submitted"
            value={s.total}
            icon={ClipboardList}
            tone="bg-[#10B981]/10 text-[#34D399] border-[#10B981]/20"
          />
          <StatCard
            label="Pending Review"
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
            label="Resolved"
            value={s.resolved}
            icon={CheckCircle2}
            tone="bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
          />
        </div>
      )}

      {/* Recent Complaints & Updates */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ComplaintsTable
            title="Recent Reports"
            base="/citizen/complaints"
            hideFilters
            compact
          />
        </div>

        <div className="space-y-6">
          <Card
            title="Recent Updates"
            action={
              <Link
                to="/citizen/notifications"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#34D399] hover:underline"
              >
                View all
                <ArrowRight className="h-3 w-3" />
              </Link>
            }
          >
            {notes.length ? (
              <ul className="divide-y divide-[#26352D]/60 -my-2">
                {notes.map((n) => (
                  <li key={n.id} className="py-3 first:pt-1 last:pb-1">
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.read ? 'bg-[#26352D]' : 'bg-[#10B981]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs leading-snug ${n.read ? 'text-[#9CAFA4]' : 'font-medium text-[#F3F7F4]'}`}>
                          {n.text}
                        </p>
                        <p className="mt-1 text-[11px] text-[#9CAFA4]/75">{fmtDateTime(n.at)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-6 text-center text-[#9CAFA4]">
                <Bell className="mx-auto h-7 w-7 text-[#9CAFA4]/40 mb-2" />
                <p className="text-xs font-medium text-[#F3F7F4]">No updates yet</p>
                <p className="text-[11px] text-[#9CAFA4]">Status updates on your complaints will appear here.</p>
              </div>
            )}
          </Card>

          <div className="card p-4 bg-[#1B2520]/60 border-[#26352D]">
            <div className="flex items-start gap-3">
              <div className="rounded-lg border border-[#F59E0B]/25 bg-[#F59E0B]/10 p-2 text-[#FBBF24] shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-[#F3F7F4]">Hazardous Waste Priority</p>
                <p className="text-[#9CAFA4] leading-relaxed">
                  For chemical spills, medical waste, or blocked drainage hazards, set severity to &ldquo;Severe&rdquo; and pinpoint the nearest landmark.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
