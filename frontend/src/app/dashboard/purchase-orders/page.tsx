'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function PurchaseOrdersPage() {
  const [pos, setPos] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  
  // Form state
  const [vendorId, setVendorId] = useState('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [poRes, vendorRes] = await Promise.all([
        api.get('/purchase-orders'),
        api.get('/vendors')
      ]);
      setPos(poRes.data.data);
      setVendors(vendorRes.data.data);
      if (vendorRes.data.data.length > 0) {
        setVendorId(vendorRes.data.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/purchase-orders', {
        vendor_id: parseInt(vendorId),
        items: [{
          product_name: productName,
          quantity: parseInt(quantity.toString()),
          unit_price: parseFloat(unitPrice.toString())
        }]
      });
      // Reset form
      setProductName(''); setQuantity(1); setUnitPrice(0);
      fetchData();
    } catch (err) {
      alert('Failed to create PO');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Purchase Orders</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-lg font-semibold mb-4">Create Purchase Order</h2>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">Vendor</label>
            <select value={vendorId} onChange={(e) => setVendorId(e.target.value)} className="border p-2 rounded w-48" required>
              {vendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Product Name</label>
            <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="border p-2 rounded" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Qty</label>
            <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} className="border p-2 rounded w-24" required />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Unit Price</label>
            <input type="number" min="0" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(parseFloat(e.target.value))} className="border p-2 rounded w-32" required />
          </div>
          <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded h-[42px]">
            {loading ? 'Creating...' : 'Create PO'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">PO ID</th>
              <th className="p-4 border-b">Vendor</th>
              <th className="p-4 border-b">Status</th>
              <th className="p-4 border-b">Total Amount</th>
              <th className="p-4 border-b">Date</th>
            </tr>
          </thead>
          <tbody>
            {pos.map((po) => (
              <tr key={po.id} className="border-b">
                <td className="p-4 font-medium">#{po.id}</td>
                <td className="p-4">{po.vendor_name}</td>
                <td className="p-4">
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-bold uppercase">
                    {po.status}
                  </span>
                </td>
                <td className="p-4">${po.total_amount}</td>
                <td className="p-4">{new Date(po.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {pos.length === 0 && (
              <tr><td colSpan={5} className="p-4 text-center text-gray-500">No purchase orders found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}