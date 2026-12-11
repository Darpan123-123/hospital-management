'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Stats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  pendingAppointments: number;
  totalMedicines: number;
  lowStockMedicines: number;
  unpaidBills: number;
  role: string;
}

interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  reason: string | null;
  status: string;
  doctor: { user: { name: string }; specialization: string };
}

interface PatientProfile {
  id: string;
  bloodGroup: string | null;
  gender: string | null;
  address: string | null;
  medicalHistory: string | null;
  dateOfBirth: string | null;
  emergencyContact: string | null;
  user: { name: string; email: string; phone: string | null };
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, meRes, apptRes, patientRes] = await Promise.all([
          fetch('/api/dashboard/stats'),
          fetch('/api/auth/me'),
          fetch('/api/appointments'),
          fetch('/api/patients'),
        ]);

        const statsData = await statsRes.json();
        const meData = await meRes.json();
        const apptData = await apptRes.json();
        const patientData = await patientRes.json();

        setStats(statsData);
        if (meData.user) setUserName(meData.user.name);

        if (Array.isArray(apptData)) {
          setMyAppointments(apptData.slice(0, 5)); // latest 5
        }

        if (Array.isArray(patientData) && patientData.length > 0) {
          setProfile(patientData[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="text-slate-500">Loading dashboard...</div>;
  }

  if (!stats) {
    return <div className="text-red-500">Failed to load stats</div>;
  }

  // ===================== PATIENT DASHBOARD =====================
  if (stats.role === 'PATIENT') {
    const upcoming = myAppointments.filter(
      (a) => a.status === 'PENDING' || a.status === 'CONFIRMED'
    );
    const completed = myAppointments.filter((a) => a.status === 'COMPLETED');

    return (
      <div>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {userName || 'Patient'} 👋
          </h1>
          <p className="text-slate-600 mt-1">
            Manage your appointments and health records
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div className="card p-5">
            <p className="text-sm text-slate-500">Upcoming Appointments</p>
            <p className="text-3xl font-bold text-sky-600 mt-1">{upcoming.length}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{completed.length}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-slate-500">Total Appointments</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{myAppointments.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Appointments */}
          <div className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">Upcoming Appointments</h2>
              <Link href="/dashboard/appointments" className="text-sm text-sky-600 hover:underline">
                View all
              </Link>
            </div>

            {upcoming.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <p className="mb-3">No upcoming appointments</p>
                <Link href="/dashboard/appointments" className="btn-primary">
                  Book an Appointment
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-50 border border-slate-100"
                  >
                    <div>
                      <p className="font-medium text-slate-900">{a.doctor.user.name}</p>
                      <p className="text-sm text-slate-500">{a.doctor.specialization}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {new Date(a.date).toLocaleDateString()} • {a.timeSlot}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        a.status === 'CONFIRMED'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profile Card */}
          <div className="card p-6">
            <h2 className="font-semibold text-lg mb-4">My Profile</h2>
            {profile ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-slate-500">Name</p>
                  <p className="font-medium">{profile.user.name}</p>
                </div>
                <div>
                  <p className="text-slate-500">Email</p>
                  <p className="font-medium">{profile.user.email}</p>
                </div>
                {profile.user.phone && (
                  <div>
                    <p className="text-slate-500">Phone</p>
                    <p className="font-medium">{profile.user.phone}</p>
                  </div>
                )}
                {profile.gender && (
                  <div>
                    <p className="text-slate-500">Gender</p>
                    <p className="font-medium capitalize">{profile.gender.toLowerCase()}</p>
                  </div>
                )}
                {profile.bloodGroup && (
                  <div>
                    <p className="text-slate-500">Blood Group</p>
                    <p className="font-medium text-red-600">{profile.bloodGroup}</p>
                  </div>
                )}
                {profile.dateOfBirth && (
                  <div>
                    <p className="text-slate-500">Date of Birth</p>
                    <p className="font-medium">
                      {new Date(profile.dateOfBirth).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {profile.address && (
                  <div>
                    <p className="text-slate-500">Address</p>
                    <p className="font-medium">{profile.address}</p>
                  </div>
                )}
                {profile.medicalHistory && (
                  <div>
                    <p className="text-slate-500">Medical History</p>
                    <p className="font-medium text-slate-700">{profile.medicalHistory}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500 text-sm">Profile not found</p>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100">
              <Link href="/dashboard/appointments" className="btn-primary w-full text-center block">
                + Book New Appointment
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 card p-6">
          <h2 className="font-semibold text-lg mb-3">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/appointments" className="btn-primary">
              My Appointments
            </Link>
            <Link href="/dashboard/doctors" className="btn-secondary">
              Browse Doctors
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ===================== ADMIN / DOCTOR / RECEPTIONIST DASHBOARD =====================
  const cards = [
    { label: 'Total Patients', value: stats.totalPatients, href: '/dashboard/patients', color: 'bg-blue-500' },
    { label: 'Doctors', value: stats.totalDoctors, href: '/dashboard/doctors', color: 'bg-emerald-500' },
    { label: 'Appointments', value: stats.totalAppointments, href: '/dashboard/appointments', color: 'bg-violet-500' },
    { label: 'Pending Appts', value: stats.pendingAppointments, href: '/dashboard/appointments', color: 'bg-amber-500' },
    { label: 'Medicines', value: stats.totalMedicines, href: '/dashboard/medicines', color: 'bg-pink-500' },
    { label: 'Low Stock', value: stats.lowStockMedicines, href: '/dashboard/medicines', color: 'bg-red-500' },
    { label: 'Unpaid Bills', value: stats.unpaidBills, href: '#', color: 'bg-orange-500' },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-1">Welcome back! Here&apos;s an overview of the hospital.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="card p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-3 h-3 rounded-full ${card.color}`} />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-10 card p-6">
        <h2 className="font-semibold text-lg mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/appointments" className="btn-primary">
            View Appointments
          </Link>
          {(stats.role === 'ADMIN' || stats.role === 'RECEPTIONIST') && (
            <>
              <Link href="/dashboard/patients" className="btn-secondary">
                Manage Patients
              </Link>
              <Link href="/dashboard/medicines" className="btn-secondary">
                Pharmacy Stock
              </Link>
            </>
          )}
          {stats.role === 'DOCTOR' && (
            <Link href="/dashboard/appointments" className="btn-secondary">
              My Schedule
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
