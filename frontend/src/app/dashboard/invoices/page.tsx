'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [confirmedSOs, setConfirmedSOs] = useState<any[]>([]);
  const [selectedSO, setSelectedSO] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [invRes, soRes] = await Promise.all([
        api.get('/invoices'),
        api.get('/sales-orders')
      ]);
      setInvoices(invRes.data.data);
      // Sirf CONFIRMED SOs dikhayein invoice generate karne ke liye
      setConfirmedSOs(soRes.data.data.filter((so: any) => so.status === 'CONFIRMED'));
      if (soRes.data.data.filter((so: any) => so.status === 'CONFIRMED').length > 0) {
        setSelectedSO(soRes.data.data.filter((so: any) => so.status === 'CONFIRMED')[0].id.toString());
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/invoices/generate', { so_id: parseInt(selectedSO) });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to generate invoice');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (invoice_id: number) => {
    try {
      await api.post('/invoices/pay', { invoice_id });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to receive payment');
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Invoices & Payments</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-lg font-semibold mb-4">Generate Invoice from Sales Order</h2>
        <form onSubmit={handleGenerate} className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">Select Confirmed SO</label>
            <select value={selectedSO} onChange={(e) => setSelectedSO(e.target.value)} className="border p-2 rounded w-64" required>
              {confirmedSOs.map(so => <option key={so.id} value={so.id}>SO #{so.id} - {so.customer_name} (${so.total_amount})</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading || confirmedSOs.length === 0} className="bg-blue-600 text-white px-4 py-2 rounded h-[42px]">
            {loading ? 'Generating...' : 'Generate Invoice'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">Invoice ID</th>
              <th className="p-4 border-b">Customer</th>
              <th className="p-4 border-b">Amount</th>
              <th className="p-4 border-b">Status</th>
              <th className="p-4 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-b">
                <td className="p-4 font-medium">#{inv.id}</td>
                <td className="p-4">{inv.customer_name}</td>
                <td className="p-4">${inv.amount}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${inv.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {inv.status}
                  </span>
                </td>
                <td className="p-4">
                  {inv.status === 'UNPAID' && (
                    <button onClick={() => handlePay(inv.id)} className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 text-sm">
                      Receive Payment
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">No invoices found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}