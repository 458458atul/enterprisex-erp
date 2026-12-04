'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function SalesOrdersPage() {
  const [sos, setSos] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  
  // Customer Form
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  
  // SO Form
  const [customerId, setCustomerId] = useState('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [soRes, custRes, invRes] = await Promise.all([
        api.get('/sales-orders'),
        api.get('/sales-orders/customers'),
        api.get('/goods-receipts/inventory')
      ]);
      setSos(soRes.data.data);
      setCustomers(custRes.data.data);
      setInventory(invRes.data.data);
      if (custRes.data.data.length > 0) setCustomerId(custRes.data.data[0].id.toString());
      if (invRes.data.data.length > 0) setProductName(invRes.data.data[0].product_name);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/sales-orders/customers', { name: custName, email: custEmail });
      setCustName(''); setCustEmail('');
      fetchData();
    } catch (err) {
      alert('Failed to add customer');
    }
  };

  const handleCreateSO = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/sales-orders', {
        customer_id: parseInt(customerId),
        items: [{ product_name: productName, quantity, unit_price: unitPrice }]
      });
      fetchData(); // Inventory update dekhne ke liye
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create SO');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Sales Orders</h1>
      
      <div className="grid grid-cols-2 gap-8 mb-8">
        {/* Add Customer Form */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Add New Customer</h2>
          <form onSubmit={handleAddCustomer} className="flex gap-4">
            <input type="text" placeholder="Customer Name" value={custName} onChange={(e) => setCustName(e.target.value)} className="border p-2 rounded flex-1" required />
            <input type="email" placeholder="Email" value={custEmail} onChange={(e) => setCustEmail(e.target.value)} className="border p-2 rounded flex-1" required />
            <button type="submit" className="bg-gray-800 text-white px-4 py-2 rounded">Add</button>
          </form>
        </div>

        {/* Create SO Form */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4">Create Sales Order</h2>
          {error && <div className="text-red-500 mb-2">{error}</div>}
          <form onSubmit={handleCreateSO} className="flex gap-2 flex-wrap">
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="border p-2 rounded w-full mb-2" required>
              <option value="">Select Customer</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={productName} onChange={(e) => setProductName(e.target.value)} className="border p-2 rounded w-full mb-2" required>
              <option value="">Select Product (Inventory)</option>
              {inventory.map(i => <option key={i.id} value={i.product_name} disabled={i.quantity === 0}>{i.product_name} (Stock: {i.quantity})</option>)}
            </select>
            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} className="border p-2 rounded w-20" required />
            <input type="number" min="0" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(parseFloat(e.target.value))} className="border p-2 rounded w-24" required />
            <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded flex-1">Create</button>
          </form>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">SO ID</th>
              <th className="p-4 border-b">Customer</th>
              <th className="p-4 border-b">Status</th>
              <th className="p-4 border-b">Total Amount</th>
              <th className="p-4 border-b">Date</th>
            </tr>
          </thead>
          <tbody>
            {sos.map((so) => (
              <tr key={so.id} className="border-b">
                <td className="p-4 font-medium">#{so.id}</td>
                <td className="p-4">{so.customer_name}</td>
                <td className="p-4">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-bold uppercase">
                    {so.status}
                  </span>
                </td>
                <td className="p-4">${so.total_amount}</td>
                <td className="p-4">{new Date(so.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {sos.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">No sales orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}