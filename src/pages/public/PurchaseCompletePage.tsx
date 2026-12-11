import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';

export const PurchaseCompletePage: React.FC = () => {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');

  return (
    <div className="page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <div className="grid h-20 w-20 animate-pop-in place-items-center rounded-full bg-emerald-500 text-white shadow-[0_0_0_10px_theme(colors.emerald.50)]">
        <Check className="h-10 w-10" strokeWidth={3} aria-hidden="true" />
      </div>
      <h1 className="mt-8 animate-fade-up text-3xl font-extrabold [animation-delay:120ms] sm:text-4xl">You're all set!</h1>
      <p className="mt-3 max-w-md animate-fade-up text-ink-500 [animation-delay:180ms]">
        Your purchase is complete and the courses are now yours.
      </p>
      {orderId && (
        <p className="mt-6 animate-fade-up rounded-xl border border-ink-200 bg-ink-50 px-4 py-2 font-mono text-[13px] text-ink-600 [animation-delay:220ms]">
          Order #{orderId.slice(0, 8).toUpperCase()}
        </p>
      )}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link to="/courses" className="btn btn-primary">Keep exploring</Link>
        <Link to="/" className="btn btn-secondary">Back to home</Link>
      </div>
    </div>
  );
};
