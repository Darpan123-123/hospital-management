'use client';

import { useEffect, useState } from 'react';

interface Patient {
  id: string;
  bloodGroup: string | null;
  gender: string | null;
  address: string | null;
  medicalHistory: string | null;
  user: { name: string; email: string; phone: string | null };
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/patients')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setPatients(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
        <p className="text-slate-600 text-sm mt-1">Registered patients and records</p>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : patients.length === 0 ? (
        <div className="card p-8 text-center text-slate-500">No patients found.</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Contact</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Gender</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Blood Group</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Medical History</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">{p.user.name}</td>
                    <td className="px-4 py-3">
                      <div>{p.user.email}</div>
                      <div className="text-slate-500 text-xs">{p.user.phone}</div>
                    </td>
                    <td className="px-4 py-3">{p.gender || '—'}</td>
                    <td className="px-4 py-3">{p.bloodGroup || '—'}</td>
                    <td className="px-4 py-3 max-w-[200px] truncate">{p.medicalHistory || '—'}</td>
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
