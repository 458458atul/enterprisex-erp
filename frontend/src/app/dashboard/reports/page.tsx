'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

const pythonApi = axios.create({
  baseURL: 'http://localhost:8001/api',
});

export default function ReportsPage() {
  const [salesSummary, setSalesSummary] = useState<any>(null);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const [salesRes, productsRes, invRes] = await Promise.all([
        pythonApi.get('/reports/sales-summary'),
        pythonApi.get('/reports/top-products'),
        pythonApi.get('/reports/inventory-status')
      ]);
      setSalesSummary(salesRes.data.data);
      setTopProducts(productsRes.data.data);
      setInventory(invRes.data.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load reports. Make sure Python service is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  if (loading) return <div className="p-8">Loading Reports...</div>;

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Business Reports (Analytics)</h1>
      
      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Invoiced</h3>
          <p className="text-3xl font-bold text-gray-800">${salesSummary?.total_invoiced || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Paid</h3>
          <p className="text-3xl font-bold text-gray-800">${salesSummary?.total_paid || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Invoices</h3>
          <p className="text-3xl font-bold text-gray-800">{salesSummary?.total_invoices || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="text-lg font-semibold">Top Selling Products</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 border-b">Product</th>
                <th className="p-4 border-b">Qty Sold</th>
                <th className="p-4 border-b">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((p, idx) => (
                <tr key={idx} className="border-b">
                  <td className="p-4 font-medium">{p.product_name}</td>
                  <td className="p-4">{p.total_quantity_sold}</td>
                  <td className="p-4 text-green-600 font-bold">${p.total_revenue}</td>
                </tr>
              ))}
              {topProducts.length === 0 && (
                <tr><td colSpan={3} className="p-4 text-center text-gray-500">No sales data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-4 bg-gray-50 border-b">
            <h2 className="text-lg font-semibold">Inventory Status</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 border-b">Product</th>
                <th className="p-4 border-b">Quantity in Stock</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((i, idx) => (
                <tr key={idx} className="border-b">
                  <td className="p-4 font-medium">{i.product_name}</td>
                  <td className="p-4">{i.quantity}</td>
                </tr>
              ))}
              {inventory.length === 0 && (
                <tr><td colSpan={2} className="p-4 text-center text-gray-500">Inventory is empty</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}