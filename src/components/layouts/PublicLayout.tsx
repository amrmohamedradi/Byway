import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LayoutDashboard, LogOut, Search, ShoppingBag, X } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Logo } from '../common/Logo';

const SearchForm: React.FC<{ autoFocus?: boolean; onDone?: () => void }> = ({ autoFocus, onDone }) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get('search') ?? '');

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const q = query.trim();
        navigate(q ? `/courses?search=${encodeURIComponent(q)}` : '/courses');
        onDone?.();
      }}
      className="relative w-full"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-500" aria-hidden="true" />
      <input
        type="search"
        aria-label="Search courses"
        placeholder="Search for anything"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => setQuery(e.target.value)}
        className="input rounded-full bg-ink-50 py-2.5 pl-11 hover:bg-white focus:bg-white"
      />
    </form>
  );
};

const AccountMenu: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
        className="grid h-10 w-10 place-items-center rounded-full bg-ink-950 font-display text-sm font-bold text-white transition-transform duration-150 ease-out active:scale-95"
      >
        {user.name.charAt(0).toUpperCase()}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 origin-top-right animate-pop-in rounded-2xl border border-ink-200 bg-white p-1.5 shadow-lift"
        >
          <div className="px-3 py-2.5">
            <p className="text-[13px] text-ink-500">Signed in as</p>
            <p className="truncate text-sm font-semibold text-ink-900">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-ink-100" />
          {user.role === 'admin' && (
            <Link role="menuitem" to="/admin/dashboard" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-ink-50">
              <LayoutDashboard className="h-4 w-4 text-ink-500" aria-hidden="true" /> Admin dashboard
            </Link>
          )}
          <button
            role="menuitem"
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-700 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4 text-ink-500" aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
};

export const PublicLayout: React.FC = () => {
  const { user, cart, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);

  useEffect(() => setMobileSearch(false), [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] btn btn-primary">
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
        <div className="page flex h-16 items-center gap-4 lg:gap-8">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavLink
              to="/courses"
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'text-ink-950' : 'text-ink-500 hover:text-ink-950'}`
              }
            >
              Explore courses
            </NavLink>
          </nav>

          <div className="hidden max-w-md flex-1 md:block">
            <SearchForm key={location.search} />
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              className="btn btn-ghost btn-icon md:hidden"
              aria-label={mobileSearch ? 'Close search' : 'Search'}
              onClick={() => setMobileSearch((v) => !v)}
            >
              {mobileSearch ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </button>

            {user ? (
              <>
                <Link to="/cart" className="btn btn-ghost btn-icon relative" aria-label={`Cart, ${cart.length} item${cart.length === 1 ? '' : 's'}`}>
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  {cart.length > 0 && (
                    <span key={cart.length} className="absolute right-1 top-1 grid h-5 min-w-5 animate-pop-in place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-bold text-white">
                      {cart.length}
                    </span>
                  )}
                </Link>
                <AccountMenu onLogout={() => setLogoutDialogOpen(true)} />
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm hidden sm:inline-flex">Log in</Link>
                <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
              </>
            )}
          </div>
        </div>

        {mobileSearch && (
          <div className="page animate-fade-up pb-3 md:hidden">
            <SearchForm autoFocus onDone={() => setMobileSearch(false)} />
          </div>
        )}
      </header>

      <main id="main" className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-ink-200 bg-ink-50">
        <div className="page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm space-y-4">
            <Logo />
            <p className="text-[15px] leading-relaxed text-ink-500">
              Practical, expert-led courses in development and design. Learn at your own pace and keep lifetime access.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-950">Learn</h2>
            <ul className="mt-4 space-y-1.5 text-[15px] text-ink-500">
              <li><Link to="/courses" className="inline-block py-1 hover:text-ink-950">All courses</Link></li>
              <li><Link to="/cart" className="inline-block py-1 hover:text-ink-950">Your cart</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-ink-950">Account</h2>
            <ul className="mt-4 space-y-1.5 text-[15px] text-ink-500">
              {user ? (
                <li>
                  <button type="button" onClick={() => setLogoutDialogOpen(true)} className="inline-block py-1 hover:text-ink-950">Log out</button>
                </li>
              ) : (
                <>
                  <li><Link to="/login" className="inline-block py-1 hover:text-ink-950">Log in</Link></li>
                  <li><Link to="/signup" className="inline-block py-1 hover:text-ink-950">Create account</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
        <div className="border-t border-ink-200">
          <p className="page py-6 text-[13px] text-ink-500">© {new Date().getFullYear()} Byway. All rights reserved.</p>
        </div>
      </footer>

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={() => {
          logout();
          navigate('/');
        }}
        title="Log out?"
        message="You'll need to sign in again to access your cart."
        confirmLabel="Log out"
        cancelLabel="Stay"
        icon={<LogOut className="h-7 w-7 text-ink-500" />}
      />
    </div>
  );
};
