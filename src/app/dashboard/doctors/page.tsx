'use client';

import { useEffect, useState } from 'react';

interface Doctor {
  id: string;
  specialization: string;
  department: string | null;
  qualification: string | null;
  experience: number | null;
  consultationFee: number;
  availableDays: string | null;
  availableFrom: string | null;
  availableTo: string | null;
  user: { name: string; email: string; phone: string | null };
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [userRole, setUserRole] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    specialization: '',
    department: '',
    qualification: '',
    experience: '',
    consultationFee: '1000',
    availableDays: 'Mon,Tue,Wed,Thu,Fri',
    availableFrom: '09:00',
    availableTo: '17:00',
  });

  async function load() {
    setLoading(true);
    const [docRes, meRes] = await Promise.all([
      fetch('/api/doctors'),
      fetch('/api/auth/me'),
    ]);
    const docs = await docRes.json();
    const me = await meRes.json();
    if (Array.isArray(docs)) setDoctors(docs);
    if (me.user) setUserRole(me.user.role);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function addDoctor(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    const res = await fetch('/api/doctors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Failed to add doctor');
      return;
    }

    setSuccess('Doctor added successfully!');
    setShowForm(false);
    setForm({
      name: '',
      email: '',
      password: '',
      phone: '',
      specialization: '',
      department: '',
      qualification: '',
      experience: '',
      consultationFee: '1000',
      availableDays: 'Mon,Tue,Wed,Thu,Fri',
      availableFrom: '09:00',
      availableTo: '17:00',
    });
    load();
  }

  const isAdmin = userRole === 'ADMIN';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="text-slate-600 text-sm mt-1">Available doctors and their specializations</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Doctor'}
          </button>
        )}
      </div>

      {success && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-700 text-sm border border-emerald-100">
          {success}
        </div>
      )}

      {showForm && isAdmin && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold text-lg mb-4">Add New Doctor</h2>
          {error && (
            <div className="mb-3 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">
              {error}
            </div>
          )}
          <form onSubmit={addDoctor} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">Full Name *</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                placeholder="Dr. Name"
              />
            </div>
            <div>
              <label className="label">Email *</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Password *</label>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92-3xx-xxxxxxx"
              />
            </div>
            <div>
              <label className="label">Specialization *</label>
              <input
                className="input"
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                required
                placeholder="e.g. Cardiology"
              />
            </div>
            <div>
              <label className="label">Department</label>
              <input
                className="input"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="e.g. Cardiology"
              />
            </div>
            <div>
              <label className="label">Qualification</label>
              <input
                className="input"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="MBBS, FCPS"
              />
            </div>
            <div>
              <label className="label">Experience (years)</label>
              <input
                type="number"
                className="input"
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                min="0"
              />
            </div>
            <div>
              <label className="label">Consultation Fee (Rs)</label>
              <input
                type="number"
                className="input"
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Available Days</label>
              <input
                className="input"
                value={form.availableDays}
                onChange={(e) => setForm({ ...form, availableDays: e.target.value })}
                placeholder="Mon,Tue,Wed,Thu,Fri"
              />
            </div>
            <div>
              <label className="label">Available From</label>
              <input
                type="time"
                className="input"
                value={form.availableFrom}
                onChange={(e) => setForm({ ...form, availableFrom: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Available To</label>
              <input
                type="time"
                className="input"
                value={form.availableTo}
                onChange={(e) => setForm({ ...form, availableTo: e.target.value })}
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <button type="submit" className="btn-primary">
                Save Doctor
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : doctors.length === 0 ? (
        <div className="card p-8 text-center text-slate-500">No doctors found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {doctors.map((d) => (
            <div key={d.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-lg">
                  {d.user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 truncate">{d.user.name}</h3>
                  <p className="text-sky-600 text-sm font-medium">{d.specialization}</p>
                </div>
              </div>
              <div className="mt-4 space-y-1.5 text-sm text-slate-600">
                {d.qualification && <p>🎓 {d.qualification}</p>}
                {d.experience != null && <p>⏱ {d.experience} years experience</p>}
                {d.department && <p>🏥 {d.department}</p>}
                <p>💰 Consultation: Rs. {d.consultationFee}</p>
                {d.availableDays && (
                  <p>
                    📅 {d.availableDays} ({d.availableFrom} - {d.availableTo})
                  </p>
                )}
                {d.user.phone && <p>📞 {d.user.phone}</p>}
                <p className="text-xs text-slate-400">{d.user.email}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
