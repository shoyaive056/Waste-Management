import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Mail, MapPin, Phone, Shield, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Card, ErrorBox, Field, useToast } from '../components/ui';

const schema = z.object({
  name: z.string().min(2, 'Enter your name').max(80),
  phone: z.string().regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number'),
  address: z.string().min(3, 'Enter your address').max(200),
});

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [err, setErr] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: user,
  });

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'team':
        return 'Collection Crew Leader';
      default:
        return 'Citizen';
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="border-b border-[#26352D] pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Profile</h1>
        <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
          Manage your personal details and contact preferences.
        </p>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pb-6 border-b border-[#26352D]">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/15 text-lg font-semibold text-[#34D399]">
            {user.name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')
              .toUpperCase()}
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-[#F3F7F4]">{user.name}</h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-[#34D399] bg-[#10B981]/10 px-2.5 py-0.5 rounded-full border border-[#10B981]/25">
                <Shield className="h-3 w-3" />
                {getRoleLabel(user.role)}
              </span>
              <span className="text-[#9CAFA4] font-mono">{user.email}</span>
            </div>
          </div>
        </div>

        <form
          className="space-y-4 pt-6"
          onSubmit={handleSubmit(async (d) => {
            try {
              setErr('');
              await updateProfile(d);
              toast('Profile updated');
            } catch (e) {
              setErr(e.message || 'Unable to update profile.');
            }
          })}
          noValidate
        >
          <ErrorBox message={err} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name" error={errors.name?.message}>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-[#9CAFA4]" />
                <input className="input pl-9" {...register('name')} />
              </div>
            </Field>

            <Field label="Email Address">
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-[#9CAFA4]" />
                <input className="input pl-9" value={user.email} disabled />
              </div>
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact Phone" error={errors.phone?.message}>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-[#9CAFA4]" />
                <input className="input pl-9" {...register('phone')} />
              </div>
            </Field>

            <Field label="Address" error={errors.address?.message}>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-[#9CAFA4]" />
                <input className="input pl-9" {...register('address')} />
              </div>
            </Field>
          </div>

          <div className="flex justify-end pt-4 border-t border-[#26352D]">
            <button className="btn-primary" disabled={isSubmitting}>
              <Check className="h-4 w-4" />
              {isSubmitting ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
