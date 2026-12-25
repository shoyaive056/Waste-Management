import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ChevronRight, Inbox } from 'lucide-react';
import { api } from '../services/api';
import { fmtDateTime } from './ui';

export default function NotificationDropdown({ base }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(false);
  const ref = useRef(null);

  const load = useCallback(() => {
    api
      .notifications()
      .then((res) => {
        setItems(res);
        setErr(false);
      })
      .catch(() => setErr(true));
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, 15000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unread = items.filter((n) => !n.read).length;
  const detail = (n) =>
    n.complaintId
      ? `${base}/${base === '/team' ? 'tasks' : 'complaints'}/${n.complaintId}`
      : `${base}/notifications`;

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#26352D] bg-[#151D19] text-[#9CAFA4] transition-colors hover:border-[#34493E] hover:bg-[#1B2520] hover:text-[#F3F7F4] focus:outline-none focus:ring-2 focus:ring-[#10B981]/30"
        aria-label={`Notifications, ${unread} unread`}
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#10B981] px-1 text-[10px] font-bold text-[#051B12]">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 sm:w-88 max-w-[92vw] overflow-hidden rounded-xl border border-[#26352D] bg-[#151D19] shadow-card-hover">
          <div className="flex items-center justify-between border-b border-[#26352D] bg-[#101614] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F3F7F4]">
                Notifications
              </span>
              {unread > 0 && (
                <span className="rounded-full bg-[#10B981]/15 border border-[#10B981]/30 px-1.5 py-0.5 text-[10px] font-semibold text-[#34D399]">
                  {unread} new
                </span>
              )}
            </div>
            {unread > 0 && (
              <button
                className="inline-flex items-center gap-1 text-xs font-medium text-[#34D399] hover:text-[#10B981] transition-colors"
                onClick={() => api.markAllRead().then(load).catch(() => {})}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <ul className="max-h-80 divide-y divide-[#26352D]/60 overflow-y-auto">
            {err ? (
              <li className="px-4 py-6 text-center text-xs text-red-300">
                Unable to load notifications right now.
              </li>
            ) : items.length ? (
              items.slice(0, 6).map((n) => (
                <li key={n.id}>
                  <Link
                    to={detail(n)}
                    onClick={() => {
                      api.markRead(n.id).then(load).catch(() => {});
                      setOpen(false);
                    }}
                    className={`group flex items-start gap-3 px-4 py-3 text-xs sm:text-sm transition-colors ${
                      n.read ? 'hover:bg-[#1B2520] text-[#9CAFA4]' : 'bg-[#10B981]/5 hover:bg-[#1B2520] text-[#F3F7F4]'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        n.read ? 'bg-[#26352D]' : 'bg-[#10B981]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`line-clamp-2 leading-snug text-xs ${n.read ? 'text-[#9CAFA4]' : 'font-medium text-[#F3F7F4]'}`}>
                        {n.text}
                      </p>
                      <p className="mt-1 text-[11px] text-[#9CAFA4]/75">{fmtDateTime(n.at)}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#9CAFA4]/50 group-hover:text-[#F3F7F4] transition-colors mt-0.5" />
                  </Link>
                </li>
              ))
            ) : (
              <li className="flex flex-col items-center justify-center px-4 py-8 text-center text-[#9CAFA4]">
                <Inbox className="h-7 w-7 text-[#9CAFA4]/50 mb-1.5" />
                <p className="text-xs font-medium text-[#F3F7F4]">All caught up</p>
                <p className="text-[11px] text-[#9CAFA4]">No notifications at this time.</p>
              </li>
            )}
          </ul>

          <div className="border-t border-[#26352D] bg-[#101614]/80 p-2 text-center">
            <Link
              to={`${base}/notifications`}
              onClick={() => setOpen(false)}
              className="block rounded-lg py-1.5 text-xs font-medium text-[#34D399] hover:bg-[#1B2520] transition-colors"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
