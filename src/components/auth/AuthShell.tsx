import React from 'react';
import { Check } from 'lucide-react';
import { Logo } from '../common/Logo';

const points = [
  'Courses taught by working developers and designers',
  'Learn at your own pace, on any device',
  'Lifetime access to everything you buy',
];

export const AuthShell: React.FC<{ title: string; subtitle: React.ReactNode; children: React.ReactNode }> = ({ title, subtitle, children }) => (
  <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
    <div className="flex items-center justify-center px-4 py-12 sm:px-8">
      <div className="w-full max-w-[420px] animate-fade-up">
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="mt-2 text-ink-500">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
    </div>

    <aside className="relative hidden overflow-hidden bg-ink-950 lg:flex lg:flex-col lg:justify-between lg:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)]"
      />
      <Logo inverted />
      <div className="relative">
        <p className="font-display text-4xl font-extrabold leading-tight text-white">
          Learn the skills <br />
          <span className="text-brand-300">teams are hiring for.</span>
        </p>
        <ul className="mt-10 space-y-4">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-3 text-ink-300">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-brand-300">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-[13px] text-ink-500">© {new Date().getFullYear()} Byway</p>
    </aside>
  </div>
);

export const OrDivider: React.FC<{ label: string }> = ({ label }) => (
  <div className="relative my-6">
    <div className="absolute inset-0 flex items-center" aria-hidden="true">
      <div className="w-full border-t border-ink-200" />
    </div>
    <p className="relative mx-auto w-fit bg-white px-3 text-[13px] text-ink-500">{label}</p>
  </div>
);
