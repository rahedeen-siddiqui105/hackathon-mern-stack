import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { API } = useAuth();
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    API.get('/admin/stats').then(r => setStats(r.data)).catch(() => {});
    API.get('/providers?status=all').then(r => setProviders(r.data)).catch(() => {});
  }, []);

  const verifyProvider = async (id, action) => {
    await API.patch(`/providers/${id}/verify`, { action });
    API.get('/providers?status=all').then(r => setProviders(r.data));
  };

  if (!stats) return <div className="text-center py-16 text-gray-400">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['overview', 'bookings', 'providers', 'payments'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm capitalize ${tab === t ? 'bg-sahulat text-white' : 'bg-gray-100 text-gray-600'}`}>{t}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Bookings', value: stats.totalBookings?.toLocaleString(), icon: '📋' },
              { label: 'Customers', value: stats.totalCustomers?.toLocaleString(), icon: '👥' },
              { label: 'Providers', value: stats.totalProviders?.toLocaleString(), icon: '🛠️' },
              { label: 'Revenue', value: `Rs. ${(stats.totalRevenue || 0).toLocaleString()}`, icon: '💰' },
              { label: 'Services', value: stats.totalServices, icon: '📦' },
              { label: 'Reviews', value: stats.totalReviews?.toLocaleString(), icon: '⭐' },
              { label: 'App Users', value: stats.totalUsers, icon: '🔑' },
              { label: 'Fraud Flagged', value: stats.fraudPayments, icon: '🚨' },
            ].map(s => (
              <div key={s.label} className="bg-white border rounded-xl p-4">
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white border rounded-xl p-6">
              <h3 className="font-semibold mb-3">Bookings by Status</h3>
              <div className="space-y-2">
                {Object.entries(stats.bookingsByStatus || {}).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between py-1">
                    <span className="capitalize">{status}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-100 rounded-full h-2"><div className="bg-sahulat h-2 rounded-full" style={{ width: `${(count / stats.totalBookings) * 100}%` }}></div></div>
                      <span className="text-sm font-medium w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border rounded-xl p-6">
              <h3 className="font-semibold mb-3">Top Areas</h3>
              {(stats.bookingsByArea || []).map(a => (
                <div key={a._id} className="flex items-center justify-between py-1">
                  <span className="text-sm">{a._id || 'Unknown'}</span>
                  <span className="text-sm font-medium">{a.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white border rounded-xl p-6">
              <h3 className="font-semibold mb-3">Payments by Method</h3>
              {(stats.paymentsByMethod || []).map(p => (
                <div key={p._id} className="flex items-center justify-between py-1">
                  <span className="text-sm">{p._id}</span>
                  <span className="text-sm font-medium">{p.count} (Rs. {(p.total || 0).toLocaleString()})</span>
                </div>
              ))}
            </div>

            <div className="bg-white border rounded-xl p-6">
              <h3 className="font-semibold mb-3">Rating Distribution</h3>
              {(stats.ratingDistribution || []).map(r => (
                <div key={r._id} className="flex items-center gap-2 py-1">
                  <span className="text-sm w-12">{'⭐'.repeat(r._id)}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2"><div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${(r.count / stats.totalReviews) * 100}%` }}></div></div>
                  <span className="text-sm font-medium w-10 text-right">{r.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border rounded-xl p-6">
            <h3 className="font-semibold mb-3">Recent Bookings</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2">ID</th><th className="pb-2">Area</th><th className="pb-2">Status</th><th className="pb-2">Amount</th><th className="pb-2">Channel</th></tr></thead>
                <tbody>
                  {(stats.recentBookings || []).map(b => (
                    <tr key={b._id} className="border-b last:border-0">
                      <td className="py-2 font-mono text-xs">{b.booking_id || b.trackingNumber}</td>
                      <td>{b.area}</td>
                      <td><span className="capitalize">{b.status}</span></td>
                      <td>Rs. {(b.quoted_price_pkr || b.amount || 0).toLocaleString()}</td>
                      <td>{b.channel || 'App'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {tab === 'providers' && (
        <div className="space-y-3">
          {providers.map(p => (
            <div key={p._id} className="bg-white border rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-medium">{p.provider_name || p.user?.name} <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">{p.category}</span></p>
                <p className="text-sm text-gray-500">ID: {p.provider_id} • Rating: {p.rating_avg}⭐ • {p.years_experience} yrs exp</p>
                <p className="text-sm text-gray-500">Areas: {(p.areas_served || []).join(', ')}</p>
                <p className="text-sm">{p.verified ? <span className="text-green-600">Verified</span> : <span className="text-yellow-600">{p.status || 'Pending'}</span>}</p>
              </div>
              {p.status === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => verifyProvider(p._id, 'verify')} className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm">Verify</button>
                  <button onClick={() => verifyProvider(p._id, 'reject')} className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm">Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-semibold mb-3">Bookings by Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {Object.entries(stats.bookingsByStatus || {}).map(([status, count]) => (
              <div key={status} className="text-center p-3 bg-gray-50 rounded-lg">
                <p className="text-xl font-bold">{count}</p>
                <p className="text-xs text-gray-500 capitalize">{status}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-semibold mb-3">Payment Methods</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {(stats.paymentsByMethod || []).map(p => (
              <div key={p._id} className="p-3 bg-gray-50 rounded-lg">
                <p className="font-medium">{p._id}</p>
                <p className="text-xl font-bold">Rs. {(p.total || 0).toLocaleString()}</p>
                <p className="text-xs text-gray-500">{p.count} transactions</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
