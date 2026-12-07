import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function BookingDetail() {
  const { id } = useParams();
  const { user, API } = useAuth();
  const { socket } = useSocket();
  const [booking, setBooking] = useState(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get(`/bookings/${id}`).then(r => setBooking(r.data)).catch(e => setError(e.response?.data?.error));
  }, [id]);

  // Live status updates via Socket.IO
  useEffect(() => {
    if (!socket || !booking) return;
    socket.emit('watch-booking', booking._id);
    const handler = (data) => {
      if (data.bookingId === booking._id) {
        setBooking(prev => ({ ...prev, status: data.status }));
        API.get(`/bookings/${id}`).then(r => setBooking(r.data)); // refresh full data
      }
    };
    socket.on('booking-status', handler);
    return () => socket.off('booking-status', handler);
  }, [socket, booking?._id]);

  const handlePay = async () => {
    try {
      setPaying(true);
      await API.post('/payments', { bookingId: booking._id });
      const { data } = await API.get(`/bookings/${id}`);
      setBooking(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this booking?')) return;
    await API.post(`/bookings/${id}/cancel`, { reason: 'Cancelled by customer' });
    const { data } = await API.get(`/bookings/${id}`);
    setBooking(data);
  };

  if (error) return <div className="max-w-2xl mx-auto px-4 py-8"><div className="bg-red-50 text-red-600 p-4 rounded-lg">{error}</div></div>;
  if (!booking) return <div className="text-center py-16 text-gray-400">Loading...</div>;

  const statusSteps = ['requested', 'accepted', 'on-the-way', 'in-progress', 'completed'];
  const currentIdx = statusSteps.indexOf(booking.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white border rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold">{booking.service?.name}</h1>
            <p className="text-gray-500 text-sm">#{booking.trackingNumber}</p>
          </div>
          <span className="text-sm bg-sahulat-light text-sahulat px-3 py-1 rounded-full capitalize">{booking.status.replace('-', ' ')}</span>
        </div>

        {/* Status Timeline */}
        {booking.status !== 'cancelled' && (
          <div className="flex items-center mb-8 overflow-x-auto">
            {statusSteps.map((s, i) => (
              <div key={s} className="flex items-center flex-1 min-w-0">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i <= currentIdx ? 'bg-sahulat text-white' : 'bg-gray-200 text-gray-400'}`}>{i + 1}</div>
                {i < statusSteps.length - 1 && <div className={`h-1 flex-1 mx-1 ${i < currentIdx ? 'bg-sahulat' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        )}

        {/* Details */}
        <div className="space-y-3 text-sm mb-6">
          <div className="flex justify-between"><span className="text-gray-500">Date</span><span>{new Date(booking.scheduledDate).toLocaleDateString()}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Time</span><span>{booking.scheduledTime || 'Flexible'}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Address</span><span>{booking.address}, {booking.area}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Provider</span><span>{booking.provider?.name || 'Pending assignment'}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-bold">Rs. {booking.amount}</span></div>
          <div className="flex justify-between"><span className="text-gray-500">Payment</span><span>{booking.isPaid ? '✅ Paid' : '⏳ Unpaid'}</span></div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          {!booking.isPaid && !['cancelled', 'completed'].includes(booking.status) && user?.role === 'customer' && (
            <button onClick={handlePay} disabled={paying} className="flex-1 bg-sahulat text-white py-2 rounded-lg hover:bg-sahulat-dark disabled:opacity-50">
              {paying ? 'Processing...' : 'Pay from Wallet'}
            </button>
          )}
          {!['cancelled', 'completed'].includes(booking.status) && user?.role === 'customer' && (
            <button onClick={handleCancel} className="flex-1 border border-red-300 text-red-600 py-2 rounded-lg hover:bg-red-50">Cancel</button>
          )}
        </div>

        {/* Status History */}
        <div className="mt-8">
          <h3 className="font-semibold mb-3">Status History</h3>
          <div className="space-y-2">
            {booking.statusHistory?.map((h, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-sahulat" />
                <span className="capitalize font-medium">{h.status.replace('-', ' ')}</span>
                <span className="text-gray-400">{new Date(h.timestamp).toLocaleString()}</span>
                {h.note && <span className="text-gray-500">— {h.note}</span>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
