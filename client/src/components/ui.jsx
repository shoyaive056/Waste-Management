import { createContext, useCallback, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  RefreshCw,
  Search,
  X,
  XCircle,
} from 'lucide-react';

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const fmtDateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-[#9CAFA4]" role="status">
    <Loader2 className="h-6 w-6 animate-spin text-[#10B981]" />
    <span className="text-xs font-medium tracking-wide">{label}</span>
  </div>
);

export const EmptyState = ({ title, text, action }) => (
  <div className="flex flex-col items-center gap-3 py-14 text-center px-4">
    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#26352D] bg-[#1B2520] text-[#9CAFA4]">
      <Inbox className="h-5 w-5" />
    </div>
    <div className="space-y-1">
      <p className="font-semibold text-[#F3F7F4] text-sm">{title}</p>
      {text && <p className="max-w-sm text-xs text-[#9CAFA4] leading-relaxed">{text}</p>}
    </div>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const ErrorBox = ({ message, onRetry }) =>
  message ? (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-3.5 text-sm text-red-200"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444] mt-0.5" />
        <span className="text-xs sm:text-sm font-medium leading-snug">{message}</span>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline px-3 py-1.5 text-xs shrink-0">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </button>
      )}
    </div>
  ) : null;

const STATUS_STYLE = {
  Pending: 'bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/25',
  Approved: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
  Assigned: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
  'In Progress': 'bg-[#10B981]/10 text-[#34D399] border-[#10B981]/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Rejected: 'bg-[#EF4444]/10 text-red-300 border-[#EF4444]/25',
};

const STATUS_DOT = {
  Pending: 'bg-[#F59E0B]',
  Approved: 'bg-sky-400',
  Assigned: 'bg-indigo-400',
  'In Progress': 'bg-[#34D399]',
  Resolved: 'bg-[#10B981]',
  Rejected: 'bg-[#EF4444]',
};

export const StatusBadge = ({ status }) => {
  const cls = STATUS_STYLE[status] || 'bg-[#1B2520] text-[#9CAFA4] border-[#26352D]';
  const dot = STATUS_DOT[status] || 'bg-[#9CAFA4]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

export const PRIORITY_COLOR = { High: '#EF4444', Medium: '#F59E0B', Low: '#10B981' };

const PRIORITY_STYLE = {
  High: 'bg-[#EF4444]/10 text-red-300 border-[#EF4444]/25',
  Medium: 'bg-[#F59E0B]/10 text-amber-300 border-[#F59E0B]/25',
  Low: 'bg-[#10B981]/10 text-[#34D399] border-[#10B981]/25',
};

const PRIORITY_DOT = {
  High: 'bg-[#EF4444]',
  Medium: 'bg-[#F59E0B]',
  Low: 'bg-[#10B981]',
};

export const PriorityBadge = ({ priority }) => {
  const cls = PRIORITY_STYLE[priority] || 'bg-[#1B2520] text-[#9CAFA4] border-[#26352D]';
  const dot = PRIORITY_DOT[priority] || 'bg-[#9CAFA4]';
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {priority}
    </span>
  );
};

export const Card = ({ title, action, subtitle, children, className = '' }) => (
  <section className={`card ${className}`}>
    {(title || action) && (
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26352D] px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-[#F3F7F4]">{title}</h2>
          {subtitle && <p className="text-xs text-[#9CAFA4] mt-0.5">{subtitle}</p>}
        </div>
        {action && <div className="flex items-center gap-2">{action}</div>}
      </header>
    )}
    <div className="p-5">{children}</div>
  </section>
);

export const StatCard = ({ label, value, icon: Icon, hint, tone = 'text-[#34D399] bg-[#10B981]/10 border-[#10B981]/20' }) => (
  <div className="card p-5 hover:border-[#34493E] transition-colors">
    <div className="flex items-start justify-between gap-3">
      <div className="space-y-1.5 min-w-0">
        <p className="text-xs font-medium text-[#9CAFA4] truncate">{label}</p>
        <p className="text-2xl sm:text-3xl font-semibold text-[#F3F7F4] tracking-tight tabular-nums">
          {value ?? '–'}
        </p>
        {hint && <p className="text-[11px] text-[#9CAFA4]/80">{hint}</p>}
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${tone}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

export const Field = ({ label, error, optional, children }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <label className="label">{label}</label>
      {optional && <span className="text-[11px] text-[#9CAFA4]/70 font-medium">Optional</span>}
    </div>
    {children}
    {error && <p className="text-xs font-medium text-[#EF4444] mt-1">{error}</p>}
  </div>
);

export const SearchBar = ({ value, onChange, placeholder = 'Search…' }) => (
  <div className="relative w-full">
    <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#9CAFA4]/70 pointer-events-none" />
    <input
      className="input pl-10"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
    />
  </div>
);

export const Pagination = ({ page, pageSize, total, onChange }) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#26352D] px-5 py-3 bg-[#101614]/60 rounded-b-xl text-xs text-[#9CAFA4]">
      <span>
        Showing <strong className="text-[#F3F7F4] font-semibold">{from}</strong> to{' '}
        <strong className="text-[#F3F7F4] font-semibold">{to}</strong> of{' '}
        <strong className="text-[#F3F7F4] font-semibold">{total}</strong> results
      </span>
      <div className="flex items-center gap-1.5">
        <button
          className="btn-outline px-2.5 py-1 text-xs"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </button>
        <span className="px-2.5 py-1 text-[#F3F7F4] font-medium tabular-nums">
          {page} / {pages}
        </span>
        <button
          className="btn-outline px-2.5 py-1 text-xs"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

export const ConfirmationModal = ({
  open,
  title,
  text,
  confirmLabel = 'Confirm',
  danger,
  loading,
  onConfirm,
  onCancel,
}) =>
  open ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="card w-full max-w-sm p-6 bg-[#151D19] border-[#26352D] shadow-card-hover">
        <h3 className="text-base font-semibold text-[#F3F7F4] leading-snug">{title}</h3>
        <p className="mt-2 text-xs sm:text-sm text-[#9CAFA4] leading-relaxed">{text}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button className="btn-outline text-xs" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button
            className={danger ? 'btn-danger text-xs' : 'btn-primary text-xs'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  ) : null;

export const Modal = ({ open, title, onClose, children }) =>
  open ? (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="card max-h-[90vh] w-full max-w-lg overflow-hidden bg-[#151D19] border-[#26352D] shadow-card-hover flex flex-col">
        <header className="flex items-center justify-between border-b border-[#26352D] px-5 py-3.5 bg-[#101614]">
          <h3 className="text-sm font-semibold text-[#F3F7F4]">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-[#9CAFA4] hover:bg-[#1B2520] hover:text-[#F3F7F4] transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  ) : null;

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, type = 'success') => {
    const id = Math.random();
    setItems((s) => [...s, { id, message, type }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 3500);
  }, []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 right-5 z-[70] space-y-2 pointer-events-none" aria-live="polite">
        {items.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-xs sm:text-sm font-medium shadow-card-hover border ${
              t.type === 'error'
                ? 'bg-[#1F1214] border-[#EF4444]/40 text-red-200'
                : 'bg-[#151D19] border-[#10B981]/35 text-[#F3F7F4]'
            }`}
          >
            {t.type === 'error' ? (
              <XCircle className="h-4 w-4 text-[#EF4444] shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#10B981] shrink-0" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const BackLink = ({ to, children }) => (
  <Link
    to={to}
    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CAFA4] hover:text-[#34D399] transition-colors"
  >
    <ChevronLeft className="h-4 w-4" />
    {children}
  </Link>
);

export function DataTable({ columns, rows, onRowClick, empty }) {
  if (!rows.length) return empty || <EmptyState title="Nothing to display" text="No records available." />;
  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#26352D]">
            {columns.map((c) => (
              <th key={c.key} className="th">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#26352D]/60 bg-[#151D19]">
          {rows.map((r, i) => (
            <tr
              key={r.id || i}
              className={`transition-colors ${
                onRowClick ? 'cursor-pointer hover:bg-[#1B2520]' : 'hover:bg-[#1B2520]/60'
              }`}
              onClick={() => onRowClick?.(r)}
            >
              {columns.map((c) => (
                <td key={c.key} className="td">
                  {c.render ? c.render(r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
