import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, FolderOpen, LayoutDashboard, LogOut, Menu, Tags, Users, X } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { Logo } from '../common/Logo';

const navItems = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Courses', path: '/admin/courses', icon: FolderOpen },
  { name: 'Instructors', path: '/admin/instructors', icon: Users },
  { name: 'Categories', path: '/admin/categories', icon: Tags },
];

export const AdminLayout: React.FC = () => {
  const { user, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => setNavOpen(false), [location.pathname]);

  const title = navItems.find((item) => location.pathname.startsWith(item.path))?.name ?? 'Dashboard';

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Logo to="/admin/dashboard" />
        <span className="ml-2 rounded-md bg-ink-100 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-600">Admin</span>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Admin">
        {navItems.map(({ name, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive ? 'bg-ink-950 text-white' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-950'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            {name}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-ink-200 p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-600 hover:bg-ink-100 hover:text-ink-950">
          <ArrowUpRight className="h-[18px] w-[18px]" aria-hidden="true" /> View site
        </Link>
        <button
          type="button"
          onClick={() => setLogoutDialogOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-[18px] w-[18px]" aria-hidden="true" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-ink-50">
      <aside className="hidden w-64 shrink-0 border-r border-ink-200 bg-white lg:block">{sidebar}</aside>

      {navOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/40" onClick={() => setNavOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-lift [animation:fade-up_240ms_cubic-bezier(0.32,0.72,0,1)_both]">
            <button type="button" onClick={() => setNavOpen(false)} className="btn btn-ghost btn-icon absolute right-2 top-2.5" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-ink-200 bg-white px-4 sm:px-8">
          <button type="button" onClick={() => setNavOpen(true)} className="btn btn-ghost btn-icon -ml-2 lg:hidden" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-bold">{title}</h1>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-ink-500 sm:block">{user?.email}</span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-950 text-sm font-bold text-white" aria-hidden="true">
              {user?.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </header>
        <main id="main" tabIndex={0} className="flex-1 overflow-y-auto p-4 sm:p-8">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={() => {
          logout();
          navigate('/');
        }}
        title="Log out?"
        message="You'll be signed out of the admin area."
        confirmLabel="Log out"
        cancelLabel="Stay"
        icon={<LogOut className="h-7 w-7 text-ink-500" />}
      />
    </div>
  );
};
