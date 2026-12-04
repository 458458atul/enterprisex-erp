'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function VendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchVendors = async () => {
    try {
      const res = await api.get('/vendors');
      setVendors(res.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/vendors', { name, email, phone });
      setName(''); setEmail(''); setPhone('');
      fetchVendors();
    } catch (err) {
      alert('Failed to add vendor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Vendors Management</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-lg font-semibold mb-4">Add New Vendor</h2>
        <form onSubmit={handleSubmit} className="flex gap-4">
          <input type="text" placeholder="Vendor Name" value={name} onChange={(e) => setName(e.target.value)} className="border p-2 rounded" required />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="border p-2 rounded" required />
          <input type="text" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="border p-2 rounded" />
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
            {loading ? 'Adding...' : 'Add Vendor'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">ID</th>
              <th className="p-4 border-b">Name</th>
              <th className="p-4 border-b">Email</th>
              <th className="p-4 border-b">Phone</th>
            </tr>
          </thead>
          <tbody>
            {vendors.map((v) => (
              <tr key={v.id} className="border-b">
                <td className="p-4">{v.id}</td>
                <td className="p-4 font-medium">{v.name}</td>
                <td className="p-4">{v.email}</td>
                <td className="p-4">{v.phone}</td>
              </tr>
            ))}
            {vendors.length === 0 && (
              <tr><td colSpan={4} className="p-4 text-center text-gray-500">No vendors found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}