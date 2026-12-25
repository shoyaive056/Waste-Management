import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Tag, Truck } from 'lucide-react';
import { api } from '../../services/api';
import {
  Card,
  ConfirmationModal,
  DataTable,
  ErrorBox,
  Field,
  Modal,
  SearchBar,
  Spinner,
  fmtDate,
  useToast,
} from '../../components/ui';

const Pill = ({ on, yes = 'Active', no = 'Inactive' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
      on
        ? 'bg-[#10B981]/10 text-[#34D399] border-[#10B981]/25'
        : 'bg-[#1B2520] text-[#9CAFA4] border-[#26352D]'
    }`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-[#10B981]' : 'bg-[#9CAFA4]/60'}`} />
    {on ? yes : no}
  </span>
);

export function Citizens() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setErr('');
    api
      .citizens()
      .then(setRows)
      .catch((e) => setErr(e.message || 'Unable to load citizen directory.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (err) return <ErrorBox message={err} onRetry={load} />;
  if (!rows) return <Spinner label="Loading citizens…" />;

  const shown = rows.filter((u) =>
    `${u.name} ${u.email} ${u.phone || ''}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="border-b border-[#26352D] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Manage Citizens</h1>
        <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
          Review registered citizen accounts, submission volume, and account access status.
        </p>
      </div>

      <Card className="[&>div]:p-0 overflow-hidden">
        <div className="border-b border-[#26352D] p-4 bg-[#101614]/50">
          <SearchBar
            value={q}
            onChange={setQ}
            placeholder="Search citizens by name, email, or phone…"
          />
        </div>
        <DataTable
          rows={shown}
          columns={[
            {
              key: 'name',
              label: 'Citizen',
              render: (u) => (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#10B981]/25 bg-[#10B981]/10 text-xs font-semibold text-[#34D399]">
                    {u.name[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="font-medium text-[#F3F7F4]">{u.name}</span>
                </div>
              ),
            },
            {
              key: 'email',
              label: 'Email',
              render: (u) => <span className="text-[#9CAFA4] font-mono text-xs">{u.email}</span>,
            },
            {
              key: 'phone',
              label: 'Contact',
              render: (u) => <span className="text-xs text-[#9CAFA4]">{u.phone || '—'}</span>,
            },
            {
              key: 'reports',
              label: 'Reports',
              render: (u) => (
                <span className="inline-flex items-center rounded-md border border-[#26352D] bg-[#1B2520] px-2 py-0.5 font-mono text-xs text-[#F3F7F4] tabular-nums">
                  {u.reports}
                </span>
              ),
            },
            {
              key: 'createdAt',
              label: 'Registered',
              render: (u) => <span className="text-xs text-[#9CAFA4]">{fmtDate(u.createdAt)}</span>,
            },
            {
              key: 'active',
              label: 'Status',
              render: (u) => <Pill on={u.active} />,
            },
            {
              key: 'a',
              label: 'Action',
              render: (u) => (
                <button
                  className={`text-xs font-medium transition-colors ${
                    u.active ? 'text-red-400 hover:text-red-300' : 'text-[#34D399] hover:text-[#10B981]'
                  }`}
                  onClick={() => setTarget(u)}
                >
                  {u.active ? 'Deactivate' : 'Activate'}
                </button>
              ),
            },
          ]}
        />
      </Card>

      <ConfirmationModal
        open={!!target}
        danger={target?.active}
        loading={busy}
        title={`${target?.active ? 'Deactivate' : 'Activate'} Account for ${target?.name}?`}
        text={
          target?.active
            ? 'Deactivated citizens cannot sign in or submit new waste complaints.'
            : 'Activated citizens can sign in and report municipal waste incidents.'
        }
        confirmLabel={target?.active ? 'Deactivate' : 'Activate'}
        onCancel={() => setTarget(null)}
        onConfirm={async () => {
          try {
            setBusy(true);
            await api.toggleCitizen(target.id);
            toast(`Citizen account ${target.active ? 'deactivated' : 'activated'}`);
            setTarget(null);
            load();
          } catch (e) {
            toast(e.message || 'Action failed', 'error');
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

const teamSchema = z.object({
  name: z.string().min(3, 'Enter a team name'),
  leader: z.string().min(2, 'Enter the team leader name'),
  phone: z.string().regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid contact number'),
  email: z.string().email('Enter a valid email address'),
  area: z.string().min(2, 'Enter the designated service area'),
});

function TeamForm({ team, onDone }) {
  const toast = useToast();
  const [err, setErr] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(teamSchema),
    defaultValues: team || {},
  });

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={handleSubmit(async (d) => {
        try {
          setErr('');
          await api.saveTeam({ ...team, ...d, available: team ? team.available : true });
          toast(team ? 'Collection team updated' : 'Collection team registered');
          onDone();
        } catch (e) {
          setErr(e.message || 'Unable to save team.');
        }
      })}
    >
      <ErrorBox message={err} />

      <div className="space-y-3">
        {[
          ['name', 'Team Name', 'e.g., Zone 4 Rapid Response Unit'],
          ['leader', 'Crew Leader Name', 'Full name of the crew supervisor'],
          ['phone', 'Direct Phone', '+224 6xx xx xx xx'],
          ['email', 'Crew Email (Login)', 'team-zone@domain.com'],
          ['area', 'Designated Zone', 'e.g., Sector 7, North Ward'],
        ].map(([k, l, p]) => (
          <Field key={k} label={l} error={errors[k]?.message}>
            <input className="input" {...register(k)} placeholder={p} />
          </Field>
        ))}
      </div>

      {!team && (
        <div className="rounded-lg border border-[#10B981]/25 bg-[#10B981]/10 p-3 text-xs text-[#9CAFA4]">
          <p className="font-medium text-[#34D399]">Crew Account Provisioning</p>
          <p className="mt-0.5 leading-relaxed">
            A crew leader account is automatically provisioned for this email using the server-configured temporary password.
          </p>
        </div>
      )}

      <div className="pt-2">
        <button className="btn-primary w-full py-2.5" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : team ? 'Save Crew Changes' : 'Register Collection Team'}
        </button>
      </div>
    </form>
  );
}

export function Teams() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [edit, setEdit] = useState(undefined);

  const load = useCallback(() => {
    setErr('');
    api
      .teams()
      .then(setRows)
      .catch((e) => setErr(e.message || 'Unable to load collection teams.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (err) return <ErrorBox message={err} onRetry={load} />;
  if (!rows) return <Spinner label="Loading teams…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26352D] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Manage Teams</h1>
          <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
            Configure municipal collection crews, service zones, and operational availability.
          </p>
        </div>

        <button className="btn-primary self-start sm:self-auto text-xs" onClick={() => setEdit(null)}>
          <Plus className="h-4 w-4" />
          New Collection Team
        </button>
      </div>

      <Card className="[&>div]:p-0 overflow-hidden">
        <DataTable
          rows={rows}
          columns={[
            {
              key: 'name',
              label: 'Team',
              render: (t) => (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md border border-[#10B981]/25 bg-[#10B981]/10 text-[#34D399]">
                    <Truck className="h-3.5 w-3.5" />
                  </div>
                  <span className="font-medium text-[#F3F7F4]">{t.name}</span>
                </div>
              ),
            },
            {
              key: 'leader',
              label: 'Leader',
              render: (t) => <span className="text-[#F3F7F4] text-xs font-medium">{t.leader}</span>,
            },
            {
              key: 'phone',
              label: 'Contact',
              render: (t) => <span className="text-xs text-[#9CAFA4]">{t.phone}</span>,
            },
            {
              key: 'email',
              label: 'Email',
              render: (t) => <span className="text-xs font-mono text-[#9CAFA4]">{t.email}</span>,
            },
            {
              key: 'area',
              label: 'Service Zone',
              render: (t) => (
                <span className="inline-flex items-center rounded-md border border-[#26352D] bg-[#1B2520] px-2 py-0.5 text-xs text-[#F3F7F4]">
                  {t.area}
                </span>
              ),
            },
            {
              key: 'available',
              label: 'Status',
              render: (t) => <Pill on={t.available} yes="Available" no="Unavailable" />,
            },
            {
              key: 'a',
              label: 'Actions',
              render: (t) => (
                <div className="flex items-center gap-3 text-xs font-medium">
                  <button className="text-[#34D399] hover:text-[#10B981]" onClick={() => setEdit(t)}>
                    Edit
                  </button>
                  <button
                    className={t.available ? 'text-red-400 hover:text-red-300' : 'text-[#34D399] hover:text-[#10B981]'}
                    onClick={async () => {
                      try {
                        await api.saveTeam({ ...t, available: !t.available });
                        toast(`Team marked ${!t.available ? 'Available' : 'Unavailable'}`);
                        load();
                      } catch (e) {
                        toast(e.message || 'Update failed', 'error');
                      }
                    }}
                  >
                    {t.available ? 'Mark Busy' : 'Mark Available'}
                  </button>
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={edit !== undefined}
        title={edit ? `Edit Team: ${edit.name}` : 'Register Collection Team'}
        onClose={() => setEdit(undefined)}
      >
        {edit !== undefined && (
          <TeamForm
            team={edit}
            onDone={() => {
              setEdit(undefined);
              load();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export function Categories() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setErr('');
    api
      .categories()
      .then(setRows)
      .catch((e) => setErr(e.message || 'Unable to load categories.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (err) return <ErrorBox message={err} onRetry={load} />;
  if (!rows) return <Spinner label="Loading categories…" />;

  return (
    <div className="space-y-6">
      <div className="border-b border-[#26352D] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Waste Categories</h1>
        <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
          Manage classification types used in citizen reporting and rule-based priority evaluation.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Add Category">
          <form
            className="space-y-4"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!name.trim()) return;
              try {
                setSaving(true);
                await api.addCategory(name.trim());
                setName('');
                toast('Waste category added');
                load();
              } catch (ex) {
                toast(ex.message || 'Unable to add category', 'error');
              } finally {
                setSaving(false);
              }
            }}
          >
            <Field label="Category Title">
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Medical / Biohazard Waste"
                aria-label="Category name"
              />
            </Field>

            <button className="btn-primary w-full" disabled={!name.trim() || saving}>
              <Plus className="h-4 w-4" />
              {saving ? 'Adding…' : 'Add Category'}
            </button>
          </form>
        </Card>

        <div className="lg:col-span-2">
          <Card className="[&>div]:p-0 overflow-hidden" title="Configured Categories">
            <DataTable
              rows={rows}
              columns={[
                {
                  key: 'name',
                  label: 'Category',
                  render: (c) => (
                    <div className="flex items-center gap-2">
                      <Tag className="h-3.5 w-3.5 text-[#10B981]" />
                      <span className="font-medium text-[#F3F7F4]">{c.name}</span>
                    </div>
                  ),
                },
                {
                  key: 'slug',
                  label: 'Slug',
                  render: (c) => (
                    <span className="font-mono text-xs text-[#9CAFA4] bg-[#1B2520] border border-[#26352D] px-2 py-0.5 rounded">
                      {c.slug}
                    </span>
                  ),
                },
                {
                  key: 'active',
                  label: 'State',
                  render: (c) => <Pill on={c.active} yes="Active" no="Disabled" />,
                },
                {
                  key: 'a',
                  label: 'Action',
                  render: (c) => (
                    <button
                      className={`text-xs font-medium ${
                        c.active ? 'text-red-400 hover:text-red-300' : 'text-[#34D399] hover:text-[#10B981]'
                      }`}
                      onClick={async () => {
                        try {
                          await api.toggleCategory(c.id);
                          toast(`Category ${c.active ? 'disabled' : 'enabled'}`);
                          load();
                        } catch (ex) {
                          toast(ex.message || 'Action failed', 'error');
                        }
                      }}
                    >
                      {c.active ? 'Disable' : 'Enable'}
                    </button>
                  ),
                },
              ]}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
