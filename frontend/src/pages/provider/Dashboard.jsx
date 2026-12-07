import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function ProviderDashboard() {
  const { user, providerProfile, API } = useAuth();
  const { socket } = useSocket();
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('requested');

  const loadBookings = () => API.get('/bookings').then(r => setBookings(r.data.bookings));

  useEffect(() => { loadBookings(); }, []);

  // Listen for new jobs
  useEffect(() => {
    if (!socket) return;
    socket.on('new-job', () => loadBookings());
    return () => socket.off('new-job');
  }, [socket]);

  const updateStatus = async (bookingId, status) => {
    await API.patch(`/bookings/${bookingId}/status`, { status });
    loadBookings();
  };

  const filtered = bookings.filter(b => tab === 'all' ? true : b.status === tab);
  const statusColor = { requested: 'bg-yellow-100 text-yellow-800', accepted: 'bg-blue-100 text-blue-800', 'on-the-way': 'bg-purple-100 text-purple-800', 'in-progress': 'bg-indigo-100 text-indigo-800', completed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Provider Dashboard</h1>
          <p className="text-gray-500">{user?.name} • {providerProfile?.category} {providerProfile?.status === 'verified' ? '✅ Verified' : '⏳ Pending verification'}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {['requested', 'accepted', 'on-the-way', 'in-progress', 'completed', 'all'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm capitalize whitespace-nowrap ${tab === t ? 'bg-sahulat text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {t.replace('-', ' ')} ({bookings.filter(b => t === 'all' ? true : b.status === t).length})
          </button>
        ))}
      </div>

      {/* Bookings */}
      {filtered.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center text-gray-400">No bookings in this status</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(b => (
            <div key={b._id} className="bg-white border rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium">{b.service?.service_name || b.service_id || 'Service'}</p>
                  <p className="text-sm text-gray-500">#{b.trackingNumber || b.booking_id} • {b.customer_id || b.customer?.name || ''} • {b.area}</p>
                  <p className="text-sm text-gray-500">{b.scheduled_for || (b.scheduledDate && new Date(b.scheduledDate).toLocaleDateString())} {b.scheduledTime || ''}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColor[b.status]}`}>{b.status}</span>
                  <p className="text-sm font-bold mt-1">Rs. {(b.quoted_price_pkr || b.amount || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {b.status === 'requested' && <button onClick={() => updateStatus(b._id, 'accepted')} className="bg-sahulat text-white px-4 py-1.5 rounded-lg text-sm">Accept</button>}
                {b.status === 'accepted' && <button onClick={() => updateStatus(b._id, 'on-the-way')} className="bg-purple-600 text-white px-4 py-1.5 rounded-lg text-sm">On the Way</button>}
                {b.status === 'on-the-way' && <button onClick={() => updateStatus(b._id, 'in-progress')} className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm">Start Work</button>}
                {b.status === 'in-progress' && <button onClick={() => updateStatus(b._id, 'completed')} className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-sm">Complete</button>}
                {!['completed', 'cancelled'].includes(b.status) && <button onClick={() => updateStatus(b._id, 'cancelled')} className="border border-red-300 text-red-600 px-4 py-1.5 rounded-lg text-sm">Cancel</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
