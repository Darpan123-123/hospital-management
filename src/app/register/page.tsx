'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: '',
    bloodGroup: '',
    dateOfBirth: '',
    address: '',
    emergencyContact: '',
    medicalHistory: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          gender: form.gender || undefined,
          bloodGroup: form.bloodGroup || undefined,
          dateOfBirth: form.dateOfBirth || undefined,
          address: form.address || undefined,
          emergencyContact: form.emergencyContact || undefined,
          medicalHistory: form.medicalHistory || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center text-white font-bold text-xl">
              H
            </div>
            <span className="font-semibold text-xl text-slate-800">HospitalMS</span>
          </Link>
        </div>

        <div className="card p-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Create Patient Account</h1>
          <p className="text-slate-600 text-sm mb-6">Register with your details to book appointments</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="name">Full Name *</label>
                <input
                  id="name"
                  className="input"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  className="input"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  className="input"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="+92-3xx-xxxxxxx"
                />
              </div>
            </div>

            {/* Medical Details */}
            <div className="border-t border-slate-200 pt-4">
              <p className="text-sm font-medium text-slate-700 mb-3">Medical Details</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label" htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    className="input"
                    value={form.gender}
                    onChange={(e) => update('gender', e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="bloodGroup">Blood Group</label>
                  <select
                    id="bloodGroup"
                    className="input"
                    value={form.bloodGroup}
                    onChange={(e) => update('bloodGroup', e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="dateOfBirth">Date of Birth</label>
                  <input
                    id="dateOfBirth"
                    type="date"
                    className="input"
                    value={form.dateOfBirth}
                    onChange={(e) => update('dateOfBirth', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label" htmlFor="emergencyContact">Emergency Contact</label>
                  <input
                    id="emergencyContact"
                    className="input"
                    value={form.emergencyContact}
                    onChange={(e) => update('emergencyContact', e.target.value)}
                    placeholder="Phone number"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="address">Address</label>
                  <input
                    id="address"
                    className="input"
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                    placeholder="City, Area"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="medicalHistory">Medical History</label>
                  <textarea
                    id="medicalHistory"
                    className="input min-h-[80px]"
                    value={form.medicalHistory}
                    onChange={(e) => update('medicalHistory', e.target.value)}
                    placeholder="Any previous diseases, allergies, ongoing medicines..."
                  />
                </div>
              </div>
            </div>

            {/* Password */}
            <div className="border-t border-slate-200 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="password">Password *</label>
                <input
                  id="password"
                  type="password"
                  className="input"
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="confirm">Confirm Password *</label>
                <input
                  id="confirm"
                  type="password"
                  className="input"
                  value={form.confirmPassword}
                  onChange={(e) => update('confirmPassword', e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-2.5" disabled={loading}>
              {loading ? 'Creating account...' : 'Register as Patient'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link href="/login" className="text-sky-600 font-medium hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
