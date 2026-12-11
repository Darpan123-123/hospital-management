'use client';

import { useEffect, useState } from 'react';

interface Medicine {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  price: number;
  stock: number;
  manufacturer: string | null;
  expiryDate: string | null;
}

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    stock: '',
    manufacturer: '',
  });

  async function load() {
    const res = await fetch('/api/medicines');
    const data = await res.json();
    if (Array.isArray(data)) setMedicines(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function addMedicine(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/medicines', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ name: '', description: '', category: '', price: '', stock: '', manufacturer: '' });
      load();
    }
  }

  async function updateStock(id: string, stock: number) {
    await fetch(`/api/medicines/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock }),
    });
    load();
  }

  async function deleteMed(id: string) {
    if (!confirm('Delete this medicine?')) return;
    await fetch(`/api/medicines/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy / Inventory</h1>
          <p className="text-slate-600 text-sm mt-1">Manage medicines and stock levels</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Medicine'}
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold mb-4">Add New Medicine</h2>
          <form onSubmit={addMedicine} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Name *</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="label">Price (Rs) *</label>
              <input type="number" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div>
              <label className="label">Stock</label>
              <input type="number" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div>
              <label className="label">Manufacturer</label>
              <input className="input" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
            </div>
            <div>
              <label className="label">Description</label>
              <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="md:col-span-3">
              <button type="submit" className="btn-primary">Save Medicine</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Price</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Stock</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Manufacturer</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {medicines.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium">{m.name}</div>
                      {m.description && <div className="text-xs text-slate-500">{m.description}</div>}
                    </td>
                    <td className="px-4 py-3">{m.category || '—'}</td>
                    <td className="px-4 py-3">Rs. {m.price}</td>
                    <td className="px-4 py-3">
                      <span className={m.stock < 50 ? 'text-red-600 font-medium' : ''}>
                        {m.stock}
                      </span>
                      {m.stock < 50 && <span className="ml-1 text-xs text-red-500">(Low)</span>}
                    </td>
                    <td className="px-4 py-3">{m.manufacturer || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStock(m.id, m.stock + 50)}
                          className="text-xs text-sky-600 hover:underline"
                        >
                          +50
                        </button>
                        <button
                          onClick={() => deleteMed(m.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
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
