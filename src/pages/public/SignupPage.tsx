import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { GoogleLoginButton } from '../../components/auth/GoogleLoginButton';
import { FacebookLoginButton } from '../../components/auth/FacebookLoginButton';
import { AuthShell, OrDivider } from '../../components/auth/AuthShell';

// Mirrors the API's Identity password policy (8+ chars, upper, lower, digit, symbol).
// The old 6-char rule let users submit passwords the server always rejected.
const passwordRules = [
  { label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { label: 'Upper & lower case letters', test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: 'A number', test: (v: string) => /\d/.test(v) },
  { label: 'A symbol (e.g. ! @ #)', test: (v: string) => /[^a-zA-Z0-9]/.test(v) },
];

const signupSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required').max(100),
  lastName: z.string().trim().min(1, 'Last name is required').max(100),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().refine((v) => passwordRules.every((r) => r.test(v)), 'Password does not meet the requirements'),
});
type SignupValues = z.infer<typeof signupSchema>;

export const SignupPage: React.FC = () => {
  const { registerUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;
  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '' },
  });
  const password = watch('password');

  const onSubmit = async (data: SignupValues) => {
    setAuthError(null);
    try {
      await registerUser({ ...data, username: data.email });
      navigate(from ?? '/', { replace: true });
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to create account.');
    }
  };

  const field = (id: keyof SignupValues, label: string, type = 'text', autoComplete?: string) => (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <input id={id} type={type} autoComplete={autoComplete} aria-invalid={Boolean(errors[id])} aria-describedby={errors[id] ? `${id}-error` : undefined}
        className={`input ${errors[id] ? 'input-error' : ''}`} {...register(id)} />
      {errors[id] && <p id={`${id}-error`} className="field-error" role="alert">{errors[id]?.message}</p>}
    </div>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle={<>Already have one? <Link to="/login" state={location.state} className="font-semibold text-brand-700 hover:underline">Log in</Link></>}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {authError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{authError}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          {field('firstName', 'First name', 'text', 'given-name')}
          {field('lastName', 'Last name', 'text', 'family-name')}
        </div>
        {field('email', 'Email', 'email', 'email')}

        <div>
          <label htmlFor="password" className="field-label">Password</label>
          <div className="relative">
            <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" aria-invalid={Boolean(errors.password)}
              aria-describedby="password-rules" className={`input pr-12 ${errors.password ? 'input-error' : ''}`} {...register('password')} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink-500 hover:bg-ink-100 hover:text-ink-700">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <ul id="password-rules" className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {passwordRules.map((rule) => {
              const ok = rule.test(password);
              return (
                <li key={rule.label} className={`flex items-center gap-2 text-[13px] transition-colors duration-150 ${ok ? 'text-emerald-700' : errors.password ? 'text-red-600' : 'text-ink-500'}`}>
                  <span className={`grid h-4 w-4 place-items-center rounded-full transition-colors duration-150 ${ok ? 'bg-emerald-500 text-white' : 'bg-ink-200'}`}>
                    {ok && <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />}
                  </span>
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-lg w-full">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <OrDivider label="or sign up with" />
      <div className="grid grid-cols-2 gap-3">
        <GoogleLoginButton mode="signup" />
        <FacebookLoginButton mode="signup" />
      </div>
    </AuthShell>
  );
};
