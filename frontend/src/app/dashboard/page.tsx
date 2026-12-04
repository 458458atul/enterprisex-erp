'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = Cookies.get('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const userCookie = Cookies.get('user');
    if (userCookie) {
      setUser(JSON.parse(userCookie));
    }
  }, [router]);

  const handleLogout = () => {
    Cookies.remove('token');
    Cookies.remove('user');
    router.push('/login');
  };

  if (!user) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">EnterpriseX Dashboard</h1>
          <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
            Logout
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">Welcome, {user.email}!</h2>
          <p className="text-gray-600">Role: <span className="font-bold text-blue-600 uppercase">{user.role}</span></p>
        </div>
        
        {/* Navigation Buttons */}
        <div className="mt-6 flex flex-wrap gap-4">
          <a href="/dashboard/vendors" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Manage Vendors
          </a>
          <a href="/dashboard/purchase-orders" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Purchase Orders
          </a>
          <a href="/dashboard/goods-receipts" className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
            Goods Receipt & Inventory
          </a>
          <a href="/dashboard/sales-orders" className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700">
            Sales Orders
          </a>
          <a href="/dashboard/invoices" className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700">
            Invoices & Finance
          </a>
          <a href="/dashboard/reports" className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
            Business Reports
          </a>
        </div>
      </div>
    </div>
  );
}