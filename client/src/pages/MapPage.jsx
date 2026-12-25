import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import MapView from '../components/MapView';
import { Card, EmptyState, ErrorBox, PRIORITY_COLOR, Spinner } from '../components/ui';

export default function MapPage() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');
  const [pr, setPr] = useState('');

  const load = useCallback(() => {
    setErr('');
    setItems(null);
    api
      .complaints({
        pageSize: 10000,
        statusIn: user.role === 'team' ? ['Assigned', 'In Progress'] : undefined,
      })
      .then((r) => setItems(r.items))
      .catch((e) => setErr(e.message || 'Unable to load map coordinates.'));
  }, [user.role]);

  useEffect(() => {
    load();
  }, [load]);

  const shown = items?.filter((c) => !pr || c.priority === pr) || [];
  const base = user.role === 'team' ? '/team/tasks' : `/${user.role}/complaints`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26352D] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">
            {user.role === 'admin' ? 'Live Map' : 'Incident Map'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
            Geospatial overview of waste incident markers categorized by priority.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-lg border border-[#26352D] bg-[#151D19] px-3 py-1.5 text-xs text-[#9CAFA4]">
            <span className="font-medium uppercase tracking-wider text-[10px]">Priority:</span>
            {Object.entries(PRIORITY_COLOR).map(([k, v]) => (
              <span key={k} className="flex items-center gap-1.5 text-[#F3F7F4]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: v }} />
                <span>{k}</span>
              </span>
            ))}
          </div>

          <select
            className="input w-auto text-xs py-1.5 pl-3 pr-8"
            value={pr}
            onChange={(e) => setPr(e.target.value)}
            aria-label="Priority filter"
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {err ? (
        <ErrorBox message={err} onRetry={load} />
      ) : (
        <Card className="overflow-hidden [&>div]:p-0">
          {!items ? (
            <Spinner label="Loading geospatial markers…" />
          ) : !shown.length ? (
            <EmptyState
              title="No locations found"
              text="There are no incident coordinates matching the selected filter."
            />
          ) : (
            <div className="relative">
              <MapView markers={shown} height={580} detailBase={base} />
              <div className="absolute bottom-4 left-4 z-[400] rounded-lg border border-[#26352D] bg-[#151D19]/95 px-3 py-1.5 text-xs font-medium text-[#F3F7F4] backdrop-blur-sm">
                Showing {shown.length} {shown.length === 1 ? 'incident' : 'incidents'}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
