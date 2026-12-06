import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function CustomerDashboard() {
  const { user, API } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [wallet, setWallet] = useState(0);

  useEffect(() => {
    API.get('/bookings').then(r => setBookings(r.data.bookings));
    API.get('/services').then(r => setServices(r.data));
    API.get('/payments/wallet/balance').then(r => setWallet(r.data.walletBalance));
  }, []);

  const statusColor = { requested: 'bg-yellow-100 text-yellow-800', accepted: 'bg-blue-100 text-blue-800', 'on-the-way': 'bg-purple-100 text-purple-800', 'in-progress': 'bg-indigo-100 text-indigo-800', completed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-2">Welcome, {user?.name} 👋</h1>
      <p className="text-gray-500 mb-6">Manage your bookings and services</p>

      {/* Wallet Card */}
      <div className="bg-gradient-to-r from-sahulat to-sahulat-dark text-white rounded-2xl p-6 mb-8">
        <p className="text-sm opacity-80">Sahulat Wallet Balance</p>
        <p className="text-3xl font-bold">Rs. {wallet.toLocaleString()}</p>
      </div>

      {/* Quick Book */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Book a Service</h2>
          <Link to="/book" className="text-sahulat text-sm hover:underline">View all →</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {services.slice(0, 6).map(s => (
            <Link key={s._id} to={`/book?service=${s._id}`} className="bg-white border rounded-xl p-4 text-center hover:shadow-md hover:border-sahulat transition">
              <p className="text-2xl mb-1">{{'electrician':'⚡','plumber':'🔧','ac-technician':'❄️','cleaner':'🧹','carpenter':'🪚','painter':'🎨','tutor':'📚','doctor':'🩺','physiotherapist':'💪','pest-control':'🐛','beautician':'💅','mechanic':'🔩'}[s.category] || '🛠️'}</p>
              <p className="text-sm font-medium">{s.name}</p>
              <p className="text-xs text-gray-500">Rs. {s.basePrice}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Bookings */}
      <h2 className="text-lg font-semibold mb-4">Recent Bookings</h2>
      {bookings.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center text-gray-400">
          <p className="text-4xl mb-2">📋</p>
          <p>No bookings yet. Book your first service!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.slice(0, 5).map(b => (
            <Link key={b._id} to={`/bookings/${b._id}`} className="block bg-white border rounded-xl p-4 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{b.service?.name}</p>
                  <p className="text-sm text-gray-500">#{b.trackingNumber} • {new Date(b.scheduledDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColor[b.status]}`}>{b.status}</span>
                  <p className="text-sm font-medium mt-1">Rs. {b.amount}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
