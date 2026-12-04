'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export default function GoodsReceiptPage() {
  const [pos, setPos] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [posRes, invRes] = await Promise.all([
        api.get('/purchase-orders'),
        api.get('/goods-receipts/inventory')
      ]);
      // Sirf DRAFT status wale POs dikhayein jise receive karna hai
      setPos(posRes.data.data.filter((po: any) => po.status === 'DRAFT'));
      setInventory(invRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReceive = async (po_id: number) => {
    setLoading(true);
    try {
      await api.post('/goods-receipts', { po_id });
      alert('Goods received successfully! Inventory updated.');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to receive goods');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Goods Receipt (Receive Inventory)</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-lg font-semibold mb-4">Pending Purchase Orders</h2>
        <table className="w-full text-left mb-4">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">PO ID</th>
              <th className="p-4 border-b">Vendor</th>
              <th className="p-4 border-b">Amount</th>
              <th className="p-4 border-b">Action</th>
            </tr>
          </thead>
          <tbody>
            {pos.map((po) => (
              <tr key={po.id} className="border-b">
                <td className="p-4 font-medium">#{po.id}</td>
                <td className="p-4">{po.vendor_name}</td>
                <td className="p-4">${po.total_amount}</td>
                <td className="p-4">
                  <button 
                    onClick={() => handleReceive(po.id)}
                    disabled={loading}
                    className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 text-sm"
                  >
                    Receive Goods
                  </button>
                </td>
              </tr>
            ))}
            {pos.length === 0 && (
              <tr><td colSpan={4} className="p-4 text-center text-gray-500">No pending POs</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 bg-gray-50 border-b">
          <h2 className="text-lg font-semibold">Current Inventory Stock</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 border-b">Product Name</th>
              <th className="p-4 border-b">Quantity in Stock</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.id} className="border-b">
                <td className="p-4 font-medium">{item.product_name}</td>
                <td className="p-4">
                  <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded font-bold">
                    {item.quantity}
                  </span>
                </td>
              </tr>
            ))}
            {inventory.length === 0 && (
              <tr><td colSpan={2} className="p-4 text-center text-gray-500">Inventory is empty</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}