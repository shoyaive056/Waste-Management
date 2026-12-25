import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Camera, Crosshair, MapPin, Sparkles, X } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { suggestPriority } from '../../utils/priority';
import MapView from '../../components/MapView';
import { Card, ErrorBox, Field, PriorityBadge, useToast } from '../../components/ui';

const schema = z.object({
  title: z.string().min(5, 'Use at least 5 characters').max(100, 'Maximum 100 characters'),
  description: z.string().min(20, 'Describe the problem in at least 20 characters').max(2000, 'Maximum 2000 characters'),
  categoryId: z.string().min(1, 'Choose a category'),
  severity: z.enum(['low', 'medium', 'high']),
  address: z.string().min(5, 'Enter the address or nearest landmark').max(200),
  contact: z.string().min(7, 'Enter a phone number we can reach').max(30),
});

// Resize selected image before uploading via FormData.
const toDataUrl = (file) =>
  new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const s = Math.min(1, 800 / img.width);
        const c = document.createElement('canvas');
        c.width = img.width * s;
        c.height = img.height * s;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.75));
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      rej(new Error('Could not read the selected image file.'));
    };
    img.src = url;
  });

export default function SubmitComplaint() {
  const { user } = useAuth();
  const nav = useNavigate();
  const toast = useToast();

  const [cats, setCats] = useState([]);
  const [pos, setPos] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [err, setErr] = useState('');
  const [geoMsg, setGeoMsg] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { severity: 'low', contact: user.phone || '', address: '' },
  });

  useEffect(() => {
    api
      .categories()
      .then((c) => setCats(c.filter((x) => x.active)))
      .catch((e) => setErr(e.message || 'Unable to load waste categories.'));
  }, []);

  const w = watch();
  const cat = cats.find((c) => String(c.id) === String(w.categoryId));
  const suggestion = useMemo(
    () =>
      cat
        ? suggestPriority({
            categorySlug: cat.slug,
            severity: w.severity,
            text: `${w.title || ''} ${w.description || ''}`,
          })
        : null,
    [cat, w.severity, w.title, w.description]
  );

  const locate = () => {
    if (!navigator.geolocation) {
      return setGeoMsg('Geolocation is unsupported in this browser. Click on the map to place a pin.');
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPos({ lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) });
        setGeoMsg('');
      },
      () => {
        setGeoMsg('Location permission denied. Click anywhere on the map to mark the location.');
      }
    );
  };

  const onFile = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      return setErr('Photo must be a JPG, PNG, or WebP image.');
    }
    if (f.size > 5 * 1024 * 1024) {
      return setErr('Photo must be smaller than 5 MB.');
    }
    try {
      setErr('');
      setPhoto(await toDataUrl(f));
    } catch (ex) {
      setErr(ex.message);
    }
  };

  const submit = async (d) => {
    if (!pos) {
      return setErr('Please specify the incident location using "Detect Location" or by clicking on the map.');
    }
    try {
      setErr('');
      const c = await api.createComplaint({ ...d, ...pos, photo });
      toast(`Incident report ${c.id} submitted`);
      nav(`/citizen/complaints/${c.id}`);
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="border-b border-[#26352D] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Report Waste Incident</h1>
        <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
          Provide location coordinates, description, and optional photographic evidence for dispatch review.
        </p>
      </div>

      <form className="grid gap-6 lg:grid-cols-2" onSubmit={handleSubmit(submit)} noValidate>
        {/* Left: Details */}
        <Card title="Incident Details">
          <div className="space-y-4">
            <Field label="Incident Title" error={errors.title?.message}>
              <input
                className="input"
                {...register('title')}
                placeholder="e.g., Overflowing bin near community market"
              />
            </Field>

            <Field label="Description" error={errors.description?.message}>
              <textarea
                className="input min-h-28 leading-relaxed"
                {...register('description')}
                placeholder="Describe waste volume, hazard type, traffic obstruction, or odor…"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Waste Category" error={errors.categoryId?.message}>
                <select className="input" {...register('categoryId')}>
                  <option value="">Select category…</option>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Reported Severity">
                <select className="input" {...register('severity')}>
                  <option value="low">Low — Minor buildup</option>
                  <option value="medium">Medium — Moderate accumulation</option>
                  <option value="high">High — Urgent / Hazardous</option>
                </select>
              </Field>
            </div>

            {suggestion && (
              <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#34D399]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Suggested Priority</span>
                  </div>
                  <PriorityBadge priority={suggestion.priority} />
                </div>
                <p className="text-[#9CAFA4]">
                  {suggestion.reasons.join(' · ') || 'Based on selected category and severity'}. Operations dispatch confirms final priority.
                </p>
              </div>
            )}

            {/* Photo Upload */}
            <div className="space-y-2">
              <label className="label">Site Photo (Optional)</label>
              {!photo ? (
                <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#26352D] bg-[#101614] p-6 text-center cursor-pointer hover:border-[#10B981]/60 hover:bg-[#1B2520]/60 transition-colors group">
                  <div className="rounded-lg border border-[#26352D] bg-[#151D19] p-2.5 text-[#9CAFA4] group-hover:text-[#34D399] transition-colors">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div className="mt-2.5 text-xs font-medium text-[#F3F7F4]">Click to attach photo</div>
                  <p className="text-[11px] text-[#9CAFA4] mt-0.5">JPG, PNG, or WebP up to 5 MB</p>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={onFile}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="relative overflow-hidden rounded-xl border border-[#26352D] bg-[#101614]">
                  <img
                    src={photo}
                    alt="Incident preview"
                    className="max-h-56 w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setPhoto(null)}
                    className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-lg border border-[#26352D] bg-[#0B0F0E]/90 text-[#F3F7F4] hover:bg-[#EF4444] transition-colors"
                    title="Remove photo"
                    aria-label="Remove photo"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Right: Location */}
        <Card title="Location & Contact">
          <div className="space-y-4">
            <Field label="Address / Nearest Landmark" error={errors.address?.message}>
              <input
                className="input"
                {...register('address')}
                placeholder="Street name, junction, or nearby landmark"
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button type="button" className="btn-outline text-xs py-1.5 px-3" onClick={locate}>
                <Crosshair className="h-3.5 w-3.5 text-[#10B981]" />
                Detect Location
              </button>

              <div className="inline-flex items-center gap-1.5 text-xs text-[#9CAFA4]">
                <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
                {pos ? (
                  <span className="font-mono text-[#34D399] bg-[#10B981]/10 px-2 py-0.5 rounded border border-[#10B981]/25">
                    {pos.lat}, {pos.lng}
                  </span>
                ) : (
                  <span>Click anywhere on map to place pin</span>
                )}
              </div>
            </div>

            {geoMsg && (
              <p className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-2.5 text-xs text-amber-200">
                {geoMsg}
              </p>
            )}

            <MapView picked={pos} onPick={setPos} height={300} />

            <Field label="Callback Phone Number" error={errors.contact?.message}>
              <input
                className="input"
                {...register('contact')}
                placeholder="+224 6xx xx xx xx"
              />
            </Field>
          </div>
        </Card>

        {/* Footer Submit Bar */}
        <div className="lg:col-span-2 space-y-4 pt-1">
          <ErrorBox message={err} />
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => nav('/citizen')} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-primary min-w-44 py-2.5" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Submit Incident Report'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
