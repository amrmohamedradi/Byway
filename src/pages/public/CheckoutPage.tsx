import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CreditCard, Info, Loader2, Lock, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { EmptyState } from '../../components/common/EmptyState';
import { OrderSummary } from './ShoppingCartPage';
import { formatPrice } from '../../utils/format';

// Card fields are only validated when "card" is selected. Before, they were always
// required, so choosing PayPal made the form impossible to submit.
const checkoutSchema = z
  .object({
    method: z.enum(['card', 'paypal']),
    country: z.string().trim().min(1, 'Country is required'),
    state: z.string().trim().min(1, 'State / region is required'),
    cardName: z.string().optional(),
    cardNumber: z.string().optional(),
    expiryDate: z.string().optional(),
    cvv: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.method !== 'card') return;
    const digits = (v.cardNumber ?? '').replace(/\s/g, '');
    if (!v.cardName?.trim()) ctx.addIssue({ code: 'custom', path: ['cardName'], message: 'Name on card is required' });
    if (!/^\d{16}$/.test(digits)) ctx.addIssue({ code: 'custom', path: ['cardNumber'], message: 'Enter a 16-digit card number' });
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(v.expiryDate ?? '')) ctx.addIssue({ code: 'custom', path: ['expiryDate'], message: 'Use MM/YY' });
    if (!/^\d{3,4}$/.test(v.cvv ?? '')) ctx.addIssue({ code: 'custom', path: ['cvv'], message: '3 or 4 digits' });
  });

type CheckoutValues = z.infer<typeof checkoutSchema>;

const Field: React.FC<{ id: string; label: string; error?: string; children: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>> }> = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className="field-label">{label}</label>
    {React.cloneElement(children, {
      id,
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? `${id}-error` : undefined,
      className: `input ${error ? 'input-error' : ''}`,
    })}
    {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
  </div>
);

export const CheckoutPage: React.FC = () => {
  const { user, cartItems, checkout } = useApp();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { method: 'card', country: '', state: '', cardName: '', cardNumber: '', expiryDate: '', cvv: '' },
  });
  const method = watch('method');

  if (!user) return <Navigate to="/login" replace state={{ from: '/checkout' }} />;

  if (cartItems.length === 0) {
    return (
      <div className="page py-16">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Nothing to check out"
          description="Add a course to your cart first."
          action={<Link to="/courses" className="btn btn-primary">Explore courses</Link>}
        />
      </div>
    );
  }

  const onSubmit = async () => {
    setSubmitError(null);
    try {
      const orderId = await checkout();
      navigate(`/purchase-complete?orderId=${encodeURIComponent(orderId)}`, { replace: true });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Payment failed. Please try again.');
    }
  };

  return (
    <div className="page py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="flex gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>Demo checkout — no real payment is processed and card details never leave your browser.</p>
          </div>

          <section className="card p-6">
            <h2 className="text-lg font-bold">Billing address</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field id="country" label="Country" error={errors.country?.message}>
                <input autoComplete="country-name" {...register('country')} />
              </Field>
              <Field id="state" label="State / region" error={errors.state?.message}>
                <input autoComplete="address-level1" {...register('state')} />
              </Field>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="text-lg font-bold">Payment method</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {([
                { value: 'card', label: 'Credit / debit card', icon: <CreditCard className="h-5 w-5" aria-hidden="true" /> },
                { value: 'paypal', label: 'PayPal', icon: <span className="font-display text-sm font-extrabold italic text-brand-700">P</span> },
              ] as const).map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-[border-color,box-shadow] duration-150 ${
                    method === opt.value ? 'border-ink-950 shadow-[0_0_0_1px_theme(colors.ink.950)]' : 'border-ink-200 hover:border-ink-300'
                  }`}
                >
                  <input type="radio" value={opt.value} className="h-4 w-4 accent-ink-950" checked={method === opt.value} onChange={() => setValue('method', opt.value)} />
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-ink-100 text-ink-700">{opt.icon}</span>
                  <span className="text-sm font-semibold">{opt.label}</span>
                </label>
              ))}
            </div>

            {method === 'card' ? (
              <div className="mt-6 grid animate-fade-up gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Field id="cardName" label="Name on card" error={errors.cardName?.message}>
                    <input autoComplete="cc-name" {...register('cardName')} />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <Field id="cardNumber" label="Card number" error={errors.cardNumber?.message}>
                    <input inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" maxLength={19} {...register('cardNumber')} />
                  </Field>
                </div>
                <Field id="expiryDate" label="Expiry" error={errors.expiryDate?.message}>
                  <input inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" maxLength={5} {...register('expiryDate')} />
                </Field>
                <Field id="cvv" label="CVC" error={errors.cvv?.message}>
                  <input inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} {...register('cvv')} />
                </Field>
              </div>
            ) : (
              <p className="mt-6 animate-fade-up rounded-xl bg-ink-50 p-4 text-sm text-ink-600">
                You'll confirm the payment with PayPal after placing the order.
              </p>
            )}
          </section>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-6">
            <h2 className="text-lg font-bold">Courses ({cartItems.length})</h2>
            <ul className="mt-4 divide-y divide-ink-100">
              {cartItems.map((item) => (
                <li key={item.courseId} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span className="line-clamp-1 text-ink-700">{item.name}</span>
                  <span className="shrink-0 font-semibold">{formatPrice(item.price)}</span>
                </li>
              ))}
            </ul>
          </div>
          <OrderSummary>
            {submitError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{submitError}</p>}
            <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-lg w-full">
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
              {isSubmitting ? 'Placing order…' : 'Place order'}
            </button>
          </OrderSummary>
        </div>
      </form>
    </div>
  );
};
