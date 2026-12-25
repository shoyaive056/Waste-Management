import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Recycle } from 'lucide-react';
import { HOME, useAuth } from '../../contexts/AuthContext';
import { ErrorBox, Field } from '../../components/ui';

const Shell = ({ title, sub, children }) => (
  <div className="mx-auto max-w-md px-4 py-12 sm:py-16 sm:px-6">
    <div className="text-center mb-7 space-y-2">
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/15 text-[#10B981]">
        <Recycle className="h-5 w-5" />
      </div>
      <h1 className="text-2xl font-semibold text-[#F3F7F4] tracking-tight">{title}</h1>
      <p className="text-xs sm:text-sm text-[#9CAFA4] max-w-sm mx-auto">{sub}</p>
    </div>
    <div className="card p-6 sm:p-7">{children}</div>
  </div>
);

export function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const [showPw, setShowPw] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(
      z.object({
        email: z.string().email('Enter a valid email address'),
        password: z.string().min(1, 'Password is required'),
      })
    ),
  });

  if (user) return <Navigate to={HOME[user.role]} replace />;

  const submit = async (d) => {
    try {
      setErr('');
      const u = await login(d.email, d.password);
      nav(HOME[u.role]);
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <Shell title="Sign in to SWMS" sub="Access your municipal waste operations portal.">
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <ErrorBox message={err} />

        <Field label="Email Address" error={errors.email?.message}>
          <input
            className="input"
            type="email"
            autoComplete="email"
            placeholder="name@domain.com"
            {...register('email')}
          />
        </Field>

        <Field label="Password" error={errors.password?.message}>
          <div className="relative">
            <input
              className="input pr-10"
              type={showPw ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-2.5 top-2 rounded-md p-1 text-[#9CAFA4] hover:text-[#F3F7F4] transition-colors"
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <button className="btn-primary w-full py-2.5 text-sm" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="text-center text-xs text-[#9CAFA4] pt-1">
          New resident?{' '}
          <Link className="font-medium text-[#34D399] hover:underline" to="/register">
            Create citizen account
          </Link>
        </p>
      </form>
    </Shell>
  );
}

const schema = z
  .object({
    name: z.string().min(2, 'Enter your full name'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number'),
    address: z.string().min(5, 'Enter your residential or street address'),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Z]/, 'Include an uppercase letter')
      .regex(/[a-z]/, 'Include a lowercase letter')
      .regex(/\d/, 'Include a number')
      .regex(/[^\w\s]/, 'Include a special symbol (@, #, !, etc.)'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match',
  });

export function Register() {
  const { user, register: signup } = useAuth();
  const nav = useNavigate();
  const [err, setErr] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (user) return <Navigate to={HOME[user.role]} replace />;

  const submit = async (d) => {
    try {
      setErr('');
      await signup(d);
      nav('/citizen');
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <Shell title="Create Citizen Account" sub="Register to report urban waste incidents and track progress.">
      <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
        <ErrorBox message={err} />

        <Field label="Full Name" error={errors.name?.message}>
          <input className="input" placeholder="Your full name" {...register('name')} />
        </Field>

        <Field label="Email Address" error={errors.email?.message}>
          <input className="input" type="email" placeholder="name@domain.com" {...register('email')} />
        </Field>

        <Field label="Phone Contact" error={errors.phone?.message}>
          <input className="input" placeholder="+224 6xx xx xx xx" {...register('phone')} />
        </Field>

        <Field label="Street / Residential Address" error={errors.address?.message}>
          <input className="input" placeholder="Neighbourhood, street name or landmark" {...register('address')} />
        </Field>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message}>
            <div className="relative">
              <input
                className="input pr-9"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-2 top-2 rounded-md p-1 text-[#9CAFA4] hover:text-[#F3F7F4]"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          <Field label="Confirm Password" error={errors.confirm?.message}>
            <div className="relative">
              <input
                className="input pr-9"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="••••••••"
                {...register('confirm')}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((s) => !s)}
                className="absolute right-2 top-2 rounded-md p-1 text-[#9CAFA4] hover:text-[#F3F7F4]"
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
        </div>

        <p className="text-[11px] text-[#9CAFA4] leading-snug">
          Minimum 8 characters with uppercase, lowercase, numeric digit, and special symbol.
        </p>

        <button className="btn-primary w-full py-2.5 text-sm" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account…' : 'Create Account'}
        </button>

        <p className="text-center text-xs text-[#9CAFA4] pt-1">
          Already registered?{' '}
          <Link className="font-medium text-[#34D399] hover:underline" to="/login">
            Sign in
          </Link>
        </p>
      </form>
    </Shell>
  );
}
