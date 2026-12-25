import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Layers,
  MapPin,
  Shield,
  Truck,
  Users,
} from 'lucide-react';
import { Field, useToast } from '../../components/ui';

export function Landing() {
  const features = [
    {
      icon: Camera,
      title: 'Geotagged Incident Reporting',
      description:
        'Citizens submit structured waste reports with photographic evidence, GPS coordinates, and severity indicators.',
    },
    {
      icon: MapPin,
      title: 'Geospatial Operations Map',
      description:
        'Supervisors and field teams view live municipal hotspots plotted on a dark geospatial layer prioritized by urgency.',
    },
    {
      icon: Truck,
      title: 'Zone-Based Crew Dispatch',
      description:
        'Administrative dispatchers assign active reports to available collection teams with real-time assignment tracking.',
    },
    {
      icon: BarChart3,
      title: 'Analytics & Audit Trail',
      description:
        'Track status transitions, category distribution, monthly inflow versus resolution, and collection fleet performance.',
    },
  ];

  const workflowSteps = [
    { num: '01', title: 'Citizen Report', desc: 'Pin location on map, attach site image, and pick category.' },
    { num: '02', title: 'Priority Triage', desc: 'Rule engine evaluates hazard weights and suggests priority.' },
    { num: '03', title: 'Crew Dispatch', desc: 'Supervisor assigns incident to an available zone crew.' },
    { num: '04', title: 'Site Resolution', desc: 'Team updates progress in the field and closes with remarks.' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero */}
      <section className="border-b border-[#26352D] bg-[#101614]/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-xs font-medium text-[#34D399]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                Municipal Environmental Operations Platform
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-[#F3F7F4] sm:text-5xl leading-[1.12]">
                Structured civic waste management from report to resolution.
              </h1>

              <p className="max-w-xl text-sm sm:text-base text-[#9CAFA4] leading-relaxed">
                Unify citizen incident reporting, administrative dispatch, and field collection execution in one fast, transparent operational workspace.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/register" className="btn-primary px-5 py-2.5 text-sm">
                  Create Citizen Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-outline px-5 py-2.5 text-sm">
                  Sign in to Portal
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 border-t border-[#26352D] pt-6">
                <div>
                  <p className="text-sm font-semibold text-[#F3F7F4]">Geotagged</p>
                  <p className="text-xs text-[#9CAFA4]">GPS Incident Intake</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F3F7F4]">Rule-Based</p>
                  <p className="text-xs text-[#9CAFA4]">Priority Evaluation</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#F3F7F4]">Role-Scoped</p>
                  <p className="text-xs text-[#9CAFA4]">Audit Lifecycle</p>
                </div>
              </div>
            </div>

            {/* Lifecycle Preview Card */}
            <div className="lg:col-span-5">
              <div className="card p-5 bg-[#151D19] border-[#26352D]">
                <div className="flex items-center justify-between pb-3.5 border-b border-[#26352D]">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#10B981]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#9CAFA4]">
                      Incident Lifecycle
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[#34D399]">5 Stages</span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {[
                    { label: 'Pending Review', role: 'Citizen', cls: 'text-[#FBBF24] bg-[#F59E0B]/10 border-[#F59E0B]/25' },
                    { label: 'Approved & Triaged', role: 'Admin', cls: 'text-sky-300 bg-sky-500/10 border-sky-500/25' },
                    { label: 'Assigned to Crew', role: 'Dispatch', cls: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/25' },
                    { label: 'Collection In Progress', role: 'Field Team', cls: 'text-[#34D399] bg-[#10B981]/10 border-[#10B981]/25' },
                    { label: 'Resolved & Verified', role: 'Closed', cls: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30' },
                  ].map((s, i) => (
                    <div
                      key={s.label}
                      className="flex items-center justify-between rounded-lg border border-[#26352D] bg-[#1B2520]/70 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#101614] border border-[#26352D] text-[11px] font-mono text-[#9CAFA4]">
                          {i + 1}
                        </span>
                        <span className="text-xs font-medium text-[#F3F7F4]">{s.label}</span>
                      </div>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${s.cls}`}>
                        {s.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl space-y-2 mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">Platform Architecture</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F3F7F4] tracking-tight">
            Built for clear accountability across every role
          </h2>
          <p className="text-sm text-[#9CAFA4]">
            Purpose-built tools for municipal administrators, field collection teams, and residents.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card p-5 space-y-3 hover:border-[#34493E] transition-colors">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#10B981]/25 bg-[#10B981]/10 text-[#10B981]">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-sm text-[#F3F7F4]">{f.title}</h3>
              <p className="text-xs text-[#9CAFA4] leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="card p-6 sm:p-10">
          <div className="max-w-xl mb-8 space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F3F7F4]">How Incidents Move to Resolution</h2>
            <p className="text-xs sm:text-sm text-[#9CAFA4]">
              Every transition is timestamped and recorded in a persistent audit timeline.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((w) => (
              <div key={w.num} className="rounded-lg border border-[#26352D] bg-[#101614] p-4 space-y-2">
                <span className="font-mono text-xs font-semibold text-[#34D399]">{w.num}</span>
                <h4 className="font-semibold text-sm text-[#F3F7F4]">{w.title}</h4>
                <p className="text-xs text-[#9CAFA4] leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-8">
      <div className="space-y-3">
        <span className="inline-block rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1 text-xs font-medium text-[#34D399]">
          About The Platform
        </span>
        <h1 className="text-3xl font-semibold text-[#F3F7F4] tracking-tight">
          Modernizing Municipal Waste Operations
        </h1>
        <p className="text-sm sm:text-base text-[#9CAFA4] leading-relaxed">
          The Smart Waste Management System (SWMS) provides a unified digital operational backbone connecting residents, administrative dispatchers, and collection crews across the full incident lifecycle.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[#F3F7F4] text-sm">
            <Shield className="h-4 w-4 text-[#10B981]" />
            Accountability & Audit Trails
          </div>
          <p className="text-xs text-[#9CAFA4] leading-relaxed">
            Every complaint transition—from submission to triage, crew assignment, and disposal—is timestamped with actor attribution.
          </p>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[#F3F7F4] text-sm">
            <Users className="h-4 w-4 text-[#10B981]" />
            Role-Scoped Transparency
          </div>
          <p className="text-xs text-[#9CAFA4] leading-relaxed">
            Citizens track real-time progress and alerts while staff coordinate internally through operational notes and zone queues.
          </p>
        </div>
      </div>

      <div className="card p-5 bg-[#101614] space-y-2">
        <h3 className="font-semibold text-[#F3F7F4] text-sm">Rule-Based Priority Triage</h3>
        <p className="text-xs sm:text-sm text-[#9CAFA4] leading-relaxed">
          SWMS evaluates waste category hazard weights, user-reported severity levels, and location urgency keywords to recommend High, Medium, or Low priority while preserving full manual supervisor override.
        </p>
      </div>
    </div>
  );
}

export function Contact() {
  const toast = useToast();
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#F3F7F4] tracking-tight">
          Contact Municipal Support
        </h1>
        <p className="text-xs sm:text-sm text-[#9CAFA4]">
          Reach out regarding municipal waste management inquiries or platform support.
        </p>
      </div>

      {sent ? (
        <div className="card p-8 text-center space-y-3 border-[#10B981]/30">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#10B981]/15 text-[#10B981]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-[#F3F7F4] text-base">Inquiry Recorded</h3>
          <p className="text-xs sm:text-sm text-[#9CAFA4] max-w-sm mx-auto">
            Thank you for reaching out. Your inquiry has been noted.
          </p>
        </div>
      ) : (
        <form
          className="card p-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
            toast('Inquiry submitted');
          }}
        >
          <Field label="Full Name">
            <input className="input" placeholder="Your name" required />
          </Field>
          <Field label="Email Address">
            <input type="email" className="input" placeholder="you@example.com" required />
          </Field>
          <Field label="Subject">
            <input className="input" placeholder="Inquiry subject" required />
          </Field>
          <Field label="Message">
            <textarea className="input min-h-32" placeholder="Write your message here…" required />
          </Field>
          <button className="btn-primary w-full py-2.5">Send Message</button>
        </form>
      )}
    </div>
  );
}
