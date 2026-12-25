import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, ChevronRight, MailOpen } from 'lucide-react';
import { api } from '../services/api';
import { Card, EmptyState, ErrorBox, Spinner, fmtDateTime, useToast } from '../components/ui';

export default function Notifications({ base }) {
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setErr('');
    api
      .notifications()
      .then(setItems)
      .catch((e) => setErr(e.message || 'Unable to load notifications.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unreadCount = items ? items.filter((n) => !n.read).length : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26352D] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Notifications</h1>
            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full border border-[#10B981]/30 bg-[#10B981]/15 px-2.5 py-0.5 text-xs font-medium text-[#34D399]">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
            Activity updates on incident status changes, assignments, and operational alerts.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            className="btn-outline self-start sm:self-auto text-xs"
            onClick={() =>
              api
                .markAllRead()
                .then(load)
                .catch((e) => toast(e.message || 'Failed to mark notifications read', 'error'))
            }
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#10B981]" />
            Mark all as read
          </button>
        )}
      </div>

      {err ? (
        <ErrorBox message={err} onRetry={load} />
      ) : (
        <Card className="overflow-hidden [&>div]:p-0">
          {!items ? (
            <Spinner label="Loading notifications…" />
          ) : !items.length ? (
            <EmptyState
              title="No notifications"
              text="Updates regarding complaints and assignments will appear here."
            />
          ) : (
            <ul className="divide-y divide-[#26352D]/70">
              {items.map((n) => {
                const targetUrl = n.complaintId
                  ? `${base}/${base === '/team' ? 'tasks' : 'complaints'}/${n.complaintId}`
                  : null;

                return (
                  <li
                    key={n.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 transition-colors ${
                      n.read ? 'hover:bg-[#1B2520]/60' : 'bg-[#10B981]/5 hover:bg-[#1B2520]'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.read ? 'bg-[#26352D]' : 'bg-[#10B981]'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className={`text-sm leading-relaxed ${n.read ? 'text-[#9CAFA4]' : 'font-medium text-[#F3F7F4]'}`}>
                          {n.text}
                        </p>
                        <p className="mt-1 text-xs text-[#9CAFA4]/80">{fmtDateTime(n.at)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pl-5 sm:pl-0">
                      {!n.read && (
                        <button
                          onClick={() => api.markRead(n.id).then(load).catch(() => {})}
                          className="btn-ghost px-2.5 py-1 text-xs"
                        >
                          <MailOpen className="h-3.5 w-3.5" />
                          Mark read
                        </button>
                      )}
                      {targetUrl && (
                        <Link
                          to={targetUrl}
                          onClick={() => api.markRead(n.id).catch(() => {})}
                          className="btn-primary py-1.5 px-3 text-xs"
                        >
                          Open
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
}
