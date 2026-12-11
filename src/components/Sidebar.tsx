'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['ADMIN', 'DOCTOR', 'PATIENT', 'RECEPTIONIST'] },
  { href: '/dashboard/appointments', label: 'My Appointments', icon: '📅', roles: ['PATIENT'] },
  { href: '/dashboard/appointments', label: 'Appointments', icon: '📅', roles: ['ADMIN', 'DOCTOR', 'RECEPTIONIST'] },
  { href: '/dashboard/doctors', label: 'Find Doctors', icon: '👨‍⚕️', roles: ['PATIENT'] },
  { href: '/dashboard/doctors', label: 'Doctors', icon: '👨‍⚕️', roles: ['ADMIN', 'RECEPTIONIST'] },
  { href: '/dashboard/patients', label: 'Patients', icon: '👥', roles: ['ADMIN', 'RECEPTIONIST', 'DOCTOR'] },
  { href: '/dashboard/medicines', label: 'Pharmacy', icon: '💊', roles: ['ADMIN', 'RECEPTIONIST'] },
];

export default function Sidebar({ role, name }: { role: string; name: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const filtered = links.filter((l) => l.roles.includes(role));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-screen flex flex-col sticky top-0">
      <div className="p-5 border-b border-slate-700/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-sky-500/20">
            H
          </div>
          <div>
            <span className="font-bold text-white text-base tracking-tight">HospitalMS</span>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">Management</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {filtered.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={`${link.href}-${link.label}`}
              href={link.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                  : 'hover:bg-slate-800/80 hover:text-white text-slate-400'
              )}
            >
              <span className="text-base">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700/80">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-semibold text-white">
            {name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <div className="text-sm text-white font-medium truncate">{name}</div>
            <div className="text-[11px] text-slate-500 capitalize">{role.toLowerCase()}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
