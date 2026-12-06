import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { API } = useAuth();
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    API.get('/admin/stats').then(r => setStats(r.data));
    API.get('/providers?status=all').then(r => setProviders(r.data));
  }, []);

  const verifyProvider = async (id, action) => {
    await API.patch(`/providers/${id}/verify`, { action });
    API.get('/providers?status=all').then(r => setProviders(r.data));
  };

  if (!stats) return <div className="text-center py-16 text-gray-400">Loading dashboard...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {['overview', 'bookings', 'providers'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm capitalize ${tab === t ? 'bg-sahulat text-white' : 'bg-gray-100 text-gray-600'}`}>{t}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Bookings', value: stats.totalBookings, icon: '📋' },
              { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
              { label: 'Providers', value: stats.totalProviders, icon: '🛠️' },
              { label: 'Revenue', value: `Rs. ${stats.totalRevenue.toLocaleString()}`, icon: '💰' },
            ].map(s => (
              <div key={s.label} className="bg-white border rounded-xl p-4">
                <p className="text-2xl mb-1">{s.icon}</p>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Bookings by Status */}
          <div className="bg-white border rounded-xl p-6 mb-6">
            <h3 className="font-semibold mb-3">Bookings by Status</h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {Object.entries(stats.bookingsByStatus).map(([status, count]) => (
                <div key={status} className="text-center p-2 bg-gray-50 rounded-lg">
                  <p className="text-lg font-bold">{count}</p>
                  <p className="text-xs text-gray-500 capitalize">{status}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bookings by Area */}
          <div className="bg-white border rounded-xl p-6 mb-6">
            <h3 className="font-semibold mb-3">Top Areas</h3>
            {stats.bookingsByArea.map(a => (
              <div key={a._id} className="flex items-center justify-between py-2 border-b last:border-0">
                <span>{a._id || 'Unknown'}</span>
                <span className="font-medium">{a.count} bookings</span>
              </div>
            ))}
          </div>

          {/* Recent Bookings */}
          <div className="bg-white border rounded-xl p-6">
            <h3 className="font-semibold mb-3">Recent Bookings</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2">Tracking #</th><th className="pb-2">Service</th><th className="pb-2">Customer</th><th className="pb-2">Status</th><th className="pb-2">Amount</th></tr></thead>
                <tbody>
                  {stats.recentBookings.map(b => (
                    <tr key={b._id} className="border-b last:border-0">
                      <td className="py-2">{b.trackingNumber}</td>
                      <td>{b.service?.name}</td>
                      <td>{b.customer?.name}</td>
                      <td><span className="capitalize">{b.status}</span></td>
                      <td>Rs. {b.amount}</td>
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
                <p className="font-medium">{p.user?.name} <span className="text-xs bg-gray-100 px-2 py-0.5 rounded capitalize">{p.category}</span></p>
                <p className="text-sm text-gray-500">CNIC: {p.cnic} • {p.user?.area}</p>
                <p className="text-sm text-gray-500">Status: <span className="capitalize font-medium">{p.status}</span></p>
              </div>
              {p.status === 'pending' && (
                <div className="flex gap-2">
                  <button onClick={() => verifyProvider(p._id, 'verify')} className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm">Verify ✅</button>
                  <button onClick={() => verifyProvider(p._id, 'reject')} className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm">Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="bg-white border rounded-xl p-6">
          <p className="text-gray-500">All bookings are shown in the overview tab's recent bookings table. Full search and filters can be added here.</p>
        </div>
      )}
    </div>
  );
}
