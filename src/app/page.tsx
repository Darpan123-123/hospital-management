import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-sky-500/20">
              H
            </div>
            <span className="font-bold text-lg text-slate-800 tracking-tight">HospitalMS</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary text-sm">
              Login
            </Link>
            <Link href="/register" className="btn-primary text-sm">
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold mb-6 border border-sky-100">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
            Online Hospital Management System
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-slate-900 tracking-tight leading-tight">
            Healthcare Management
            <br />
            <span className="text-sky-600">Made Simple</span>
          </h1>
          <p className="mt-5 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Book appointments, manage patients, doctors, pharmacy inventory and billing — all in one modern platform.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/register" className="btn-primary text-base px-7 py-3">
              Get Started Free
            </Link>
            <Link href="/login" className="btn-secondary text-base px-7 py-3">
              Staff Login
            </Link>
          </div>
        </section>

        {/* Features */}
        <section className="bg-white border-y border-slate-200 py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl font-bold text-center text-slate-900 mb-3">Everything you need</h2>
            <p className="text-center text-slate-500 mb-10 max-w-lg mx-auto">Powerful features designed for hospitals, clinics and patients.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { title: 'Patient Management', desc: 'Register patients, maintain medical history, blood group and records securely.', icon: '👤' },
                { title: 'Doctor Directory', desc: 'Browse doctors by specialization, fees and availability.', icon: '👨‍⚕️' },
                { title: 'Appointments', desc: 'Book, confirm, complete or cancel appointments with live status.', icon: '📅' },
                { title: 'Pharmacy & Billing', desc: 'Medicine inventory, stock alerts and automatic bill generation.', icon: '💊' },
              ].map((f) => (
                <div key={f.title} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center text-2xl mb-4">
                    {f.icon}
                  </div>
                  <h3 className="font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Accounts */}
        <section className="max-w-3xl mx-auto px-4 py-16">
          <div className="card p-7">
            <h3 className="font-semibold text-lg mb-1">Demo Accounts</h3>
            <p className="text-sm text-slate-500 mb-5">
              Password for all accounts: <code className="bg-slate-100 px-2 py-0.5 rounded-md text-sky-700 font-mono text-xs">password123</code>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                { role: 'Admin', email: 'admin@hospital.com' },
                { role: 'Doctor', email: 'dr.ahmed@hospital.com' },
                { role: 'Patient', email: 'patient1@example.com' },
                { role: 'Receptionist', email: 'reception@hospital.com' },
              ].map((a) => (
                <div key={a.email} className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <div className="font-semibold text-slate-800">{a.role}</div>
                  <div className="text-slate-500 text-xs mt-0.5">{a.email}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm">
        <p>Hospital Management System © {new Date().getFullYear()} — Online Business Project</p>
      </footer>
    </div>
  );
}
