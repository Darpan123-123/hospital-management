'use client';

import { useEffect, useState } from 'react';

interface Appointment {
  id: string;
  date: string;
  timeSlot: string;
  reason: string | null;
  status: string;
  notes: string | null;
  patient: { user: { name: string; email: string; phone: string | null } };
  doctor: { user: { name: string }; specialization: string; consultationFee: number };
}

interface Doctor {
  id: string;
  specialization: string;
  consultationFee: number;
  user: { name: string };
}

interface Patient {
  id: string;
  user: { name: string; email: string; phone: string | null };
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    doctorId: '',
    patientId: '',
    date: '',
    timeSlot: '10:00-10:30',
    reason: '',
  });
  const [error, setError] = useState('');
  const [userRole, setUserRole] = useState('');

  async function load() {
    setLoading(true);
    const [apptRes, docRes, meRes, patientRes] = await Promise.all([
      fetch('/api/appointments'),
      fetch('/api/doctors'),
      fetch('/api/auth/me'),
      fetch('/api/patients'),
    ]);

    const appts = await apptRes.json();
    const docs = await docRes.json();
    const me = await meRes.json();
    const pats = await patientRes.json();

    if (Array.isArray(appts)) setAppointments(appts);
    if (Array.isArray(docs)) setDoctors(docs);
    if (Array.isArray(pats)) setPatients(pats);
    if (me.user) setUserRole(me.user.role);

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function bookAppointment(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    // For Admin / Receptionist, patientId is required
    if ((userRole === 'ADMIN' || userRole === 'RECEPTIONIST') && !form.patientId) {
      setError('Please select a patient');
      return;
    }

    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to book');
      return;
    }

    setShowForm(false);
    setForm({
      doctorId: '',
      patientId: '',
      date: '',
      timeSlot: '10:00-10:30',
      reason: '',
    });
    load();
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/appointments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function deleteAppt(id: string) {
    if (!confirm('Delete this appointment?')) return;
    await fetch(`/api/appointments/${id}`, { method: 'DELETE' });
    load();
  }

  const statusColor: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-800',
    CONFIRMED: 'bg-sky-100 text-sky-800',
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    CANCELLED: 'bg-red-100 text-red-800',
  };

  const isStaff = userRole === 'ADMIN' || userRole === 'RECEPTIONIST';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="text-slate-600 text-sm mt-1">Book and manage patient appointments</p>
        </div>
        {(userRole === 'PATIENT' || isStaff) && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Book Appointment'}
          </button>
        )}
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold mb-4">New Appointment</h2>
          {error && (
            <div className="mb-3 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
              {error}
            </div>
          )}
          <form onSubmit={bookAppointment} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Patient dropdown - only for Admin / Receptionist */}
            {isStaff && (
              <div className="md:col-span-2">
                <label className="label">Patient *</label>
                <select
                  className="input"
                  value={form.patientId}
                  onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                  required
                >
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.user.name} {p.user.phone ? `(${p.user.phone})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="label">Doctor *</label>
              <select
                className="input"
                value={form.doctorId}
                onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                required
              >
                <option value="">Select doctor</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.user.name} — {d.specialization} (Rs. {d.consultationFee})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Date *</label>
              <input
                type="date"
                className="input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <label className="label">Time Slot</label>
              <select
                className="input"
                value={form.timeSlot}
                onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
              >
                {[
                  '09:00-09:30',
                  '09:30-10:00',
                  '10:00-10:30',
                  '10:30-11:00',
                  '11:00-11:30',
                  '11:30-12:00',
                  '14:00-14:30',
                  '14:30-15:00',
                  '15:00-15:30',
                ].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Reason</label>
              <input
                className="input"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="e.g. Regular checkup"
              />
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">
                Confirm Booking
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : appointments.length === 0 ? (
        <div className="card p-8 text-center text-slate-500">No appointments found.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Patient</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Doctor</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Date & Time</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Reason</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium">{a.patient.user.name}</div>
                      <div className="text-slate-500 text-xs">{a.patient.user.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{a.doctor.user.name}</div>
                      <div className="text-slate-500 text-xs">{a.doctor.specialization}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{new Date(a.date).toLocaleDateString()}</div>
                      <div className="text-slate-500 text-xs">{a.timeSlot}</div>
                    </td>
                    <td className="px-4 py-3 max-w-[160px] truncate">{a.reason || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          statusColor[a.status] || 'bg-slate-100'
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2 flex-wrap">
                        {a.status === 'PENDING' &&
                          (userRole === 'ADMIN' ||
                            userRole === 'RECEPTIONIST' ||
                            userRole === 'DOCTOR') && (
                            <button
                              onClick={() => updateStatus(a.id, 'CONFIRMED')}
                              className="text-xs text-sky-600 hover:underline"
                            >
                              Confirm
                            </button>
                          )}
                        {(a.status === 'PENDING' || a.status === 'CONFIRMED') &&
                          (userRole === 'ADMIN' || userRole === 'DOCTOR') && (
                            <button
                              onClick={() => updateStatus(a.id, 'COMPLETED')}
                              className="text-xs text-emerald-600 hover:underline"
                            >
                              Complete
                            </button>
                          )}
                        {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                          <button
                            onClick={() => updateStatus(a.id, 'CANCELLED')}
                            className="text-xs text-amber-600 hover:underline"
                          >
                            Cancel
                          </button>
                        )}
                        {(userRole === 'ADMIN' || userRole === 'RECEPTIONIST') && (
                          <button
                            onClick={() => deleteAppt(a.id)}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
