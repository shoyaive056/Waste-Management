import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, MapPin, MessageSquare, Phone, Truck, User } from 'lucide-react';
import { api, STATUSES } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import MapView from '../components/MapView';
import {
  BackLink,
  Card,
  EmptyState,
  ErrorBox,
  PriorityBadge,
  Spinner,
  StatusBadge,
  fmtDateTime,
  useToast,
} from '../components/ui';

export default function ComplaintDetails({ back }) {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [c, setC] = useState(null);
  const [teams, setTeams] = useState([]);
  const [err, setErr] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [status, setStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [note, setNote] = useState('');
  const [team, setTeam] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setLoadErr('');
    api
      .complaint(id)
      .then(setC)
      .catch((e) => setLoadErr(e.message || 'Unable to load complaint.'));
  }, [id]);

  useEffect(() => {
    load();
    if (user.role === 'admin') {
      api.teams().then(setTeams).catch(() => {});
    }
  }, [load, user.role]);

  const run = async (fn, msg) => {
    try {
      setBusy(true);
      setErr('');
      setC(await fn());
      toast(msg);
      setRemarks('');
      setNote('');
      setStatus('');
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (loadErr) {
    return (
      <div className="space-y-4">
        <BackLink to={back}>Back</BackLink>
        <EmptyState title="Unable to open incident report" text={loadErr} />
      </div>
    );
  }

  if (!c) {
    return <Spinner label="Loading incident details…" />;
  }

  const mine = user.role === 'team' && c.teamId === user.teamId;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3 border-b border-[#26352D] pb-5">
        <BackLink to={back}>Back to list</BackLink>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-[#34D399] bg-[#10B981]/10 border border-[#10B981]/25 px-2.5 py-0.5 rounded">
                {c.id}
              </span>
              <StatusBadge status={c.status} />
              <PriorityBadge priority={c.priority} />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">{c.title}</h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#9CAFA4]">
            <Calendar className="h-4 w-4 text-[#9CAFA4]" />
            <span>Reported {fmtDateTime(c.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Overview, Photo, Map, Timeline */}
        <div className="space-y-6 lg:col-span-2">
          <Card title="Incident Information">
            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-lg border border-[#26352D] bg-[#101614] p-3">
                <dt className="text-[11px] font-medium text-[#9CAFA4]">Waste Category</dt>
                <dd className="mt-1 font-medium text-[#F3F7F4]">{c.categoryName}</dd>
              </div>

              <div className="rounded-lg border border-[#26352D] bg-[#101614] p-3">
                <dt className="text-[11px] font-medium text-[#9CAFA4]">Reported By</dt>
                <dd className="mt-1 font-medium text-[#F3F7F4] flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-[#10B981]" />
                  {c.citizenName}
                </dd>
              </div>

              <div className="rounded-lg border border-[#26352D] bg-[#101614] p-3">
                <dt className="text-[11px] font-medium text-[#9CAFA4]">Assigned Crew</dt>
                <dd className="mt-1 font-medium text-[#F3F7F4] flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-[#10B981]" />
                  {c.teamName || 'Unassigned'}
                </dd>
              </div>

              <div className="rounded-lg border border-[#26352D] bg-[#101614] p-3">
                <dt className="text-[11px] font-medium text-[#9CAFA4]">Citizen Contact</dt>
                <dd className="mt-1 font-medium text-[#F3F7F4] flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-[#10B981]" />
                  {c.contact}
                </dd>
              </div>

              <div className="rounded-lg border border-[#26352D] bg-[#101614] p-3">
                <dt className="text-[11px] font-medium text-[#9CAFA4]">Address</dt>
                <dd className="mt-1 font-medium text-[#F3F7F4] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#10B981] shrink-0" />
                  <span>{c.address}</span>
                </dd>
              </div>

              <div className="rounded-lg border border-[#26352D] bg-[#101614] p-3">
                <dt className="text-[11px] font-medium text-[#9CAFA4]">Coordinates</dt>
                <dd className="mt-1 font-mono text-xs font-medium text-[#34D399]">
                  {c.lat.toFixed(5)}, {c.lng.toFixed(5)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 space-y-2 border-t border-[#26352D] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CAFA4]">Description</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[#F3F7F4] whitespace-pre-line rounded-lg border border-[#26352D] bg-[#101614] p-3.5">
                {c.description}
              </p>
            </div>

            {c.photo && (
              <div className="mt-5 space-y-2 border-t border-[#26352D] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9CAFA4]">Site Photo</h3>
                <div className="overflow-hidden rounded-xl border border-[#26352D] bg-[#0B0F0E]">
                  <img src={c.photo} alt="Waste site condition" className="max-h-80 w-full object-contain" />
                </div>
              </div>
            )}
          </Card>

          <Card title="Location Map">
            <MapView markers={[c]} height={280} />
          </Card>

          <Card title="Status History">
            <div className="relative pl-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[#26352D]">
              <ol className="space-y-5">
                {c.history.map((h, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-6 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#10B981] ring-4 ring-[#10B981]/15">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#051B12]" />
                    </span>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={h.to} />
                        <span className="text-xs text-[#9CAFA4]">{fmtDateTime(h.at)}</span>
                        <span className="text-xs text-[#9CAFA4]">by {h.byName}</span>
                      </div>
                      {h.remarks && (
                        <p className="rounded-lg border border-[#26352D] bg-[#101614] p-2.5 text-xs text-[#F3F7F4]">
                          {h.remarks}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Card>
        </div>

        {/* Right: Actions & Internal Notes */}
        <div className="space-y-6">
          <ErrorBox message={err} />

          {user.role === 'admin' && (
            <>
              <Card title="Update Status">
                <div className="space-y-3">
                  <select
                    className="input text-xs"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    aria-label="New status"
                  >
                    <option value="">Select status…</option>
                    {STATUSES.filter((s) => s !== c.status && s !== 'Assigned').map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input text-xs"
                    placeholder="Remarks (optional)"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                  <button
                    className="btn-primary w-full text-xs py-2.5"
                    disabled={!status || busy}
                    onClick={() => run(() => api.setStatus(c.id, status, remarks), `Status set to ${status}`)}
                  >
                    Update Status
                  </button>
                </div>
              </Card>

              <Card title="Assign Collection Crew">
                <div className="space-y-3">
                  <select
                    className="input text-xs"
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    aria-label="Team"
                  >
                    <option value="">Select team…</option>
                    {teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} {t.available ? '' : '(Unavailable)'}
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn-primary w-full text-xs py-2.5"
                    disabled={!team || busy}
                    onClick={() =>
                      run(() => api.assign(c.id, team), c.teamId ? 'Task reassigned' : 'Crew assigned')
                    }
                  >
                    {c.teamId ? 'Reassign Crew' : 'Assign Crew'}
                  </button>
                </div>
              </Card>

              <Card title="Priority Override">
                <div className="space-y-3">
                  <p className="text-xs text-[#9CAFA4]">
                    Suggested: <span className="font-semibold text-[#F3F7F4]">{c.suggestedPriority}</span>
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {['High', 'Medium', 'Low'].map((p) => (
                      <button
                        key={p}
                        disabled={busy}
                        className={
                          c.priority === p ? 'btn-primary py-1.5 text-xs' : 'btn-outline py-1.5 text-xs'
                        }
                        onClick={() =>
                          c.priority !== p &&
                          run(() => api.setPriority(c.id, p), `Priority updated to ${p}`)
                        }
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>
            </>
          )}

          {mine && (
            <Card title="Field Crew Actions">
              <div className="space-y-3">
                <textarea
                  className="input text-xs"
                  placeholder="Field notes, arrival remarks, or cleanup summary…"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  rows={3}
                />
                {c.status === 'Assigned' && (
                  <button
                    className="btn-primary w-full text-xs py-2.5"
                    disabled={busy}
                    onClick={() => run(() => api.setStatus(c.id, 'In Progress', remarks), 'Task started')}
                  >
                    Start Cleanup (In Progress)
                  </button>
                )}
                {c.status === 'In Progress' && (
                  <button
                    className="btn-primary w-full text-xs py-2.5"
                    disabled={busy}
                    onClick={() => run(() => api.setStatus(c.id, 'Resolved', remarks), 'Task resolved')}
                  >
                    Mark as Resolved
                  </button>
                )}
                {!['Assigned', 'In Progress'].includes(c.status) && (
                  <p className="rounded-lg border border-[#26352D] bg-[#101614] p-3 text-center text-xs text-[#9CAFA4]">
                    Current status is <span className="font-semibold text-[#F3F7F4]">{c.status}</span>. No field actions available.
                  </p>
                )}
              </div>
            </Card>
          )}

          {user.role !== 'citizen' && (
            <Card title="Internal Notes">
              <div className="space-y-3">
                <ul className="space-y-2 text-xs">
                  {c.notes.map((n) => (
                    <li
                      key={n.id}
                      className="rounded-lg border border-[#26352D] bg-[#101614] p-2.5 space-y-1"
                    >
                      <p className="text-[#F3F7F4] leading-relaxed">{n.text}</p>
                      <p className="text-[11px] text-[#9CAFA4]">
                        {n.byName} · {fmtDateTime(n.at)}
                      </p>
                    </li>
                  ))}
                  {!c.notes.length && (
                    <li className="text-center py-3 text-[#9CAFA4]">No internal notes yet.</li>
                  )}
                </ul>

                <div className="space-y-2 pt-2 border-t border-[#26352D]">
                  <textarea
                    className="input text-xs"
                    placeholder="Add operational note for staff…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={2}
                  />
                  <button
                    className="btn-outline w-full text-xs"
                    disabled={!note.trim() || busy}
                    onClick={() => run(() => api.addNote(c.id, note.trim()), 'Note added')}
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#10B981]" />
                    Add Internal Note
                  </button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
