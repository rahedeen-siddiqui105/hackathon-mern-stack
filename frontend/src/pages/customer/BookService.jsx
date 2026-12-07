import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';

export default function BookService() {
  const { user, API } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { serviceId: searchParams.get('service') || '', address: user?.address || '', area: user?.area || '' },
  });
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    API.get('/services').then(r => setServices(r.data));
    API.get('/providers').then(r => setProviders(r.data));
  }, []);

  const onSubmit = async (data) => {
    try {
      setError('');
      setSubmitting(true);
      const { data: booking } = await API.post('/bookings', data);
      navigate(`/bookings/${booking._id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Book a Service</h1>
      {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}
      <form onSubmit={handleSubmit(onSubmit)} className="bg-white border rounded-2xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Service *</label>
          <select {...register('serviceId', { required: 'Select a service' })} className="w-full px-4 py-2 border rounded-lg">
            <option value="">Choose service</option>
            {services.map(s => <option key={s._id} value={s._id}>{s.service_name} - Rs. {s.min_price_pkr} - {s.max_price_pkr}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Provider (optional)</label>
          <select {...register('providerId')} className="w-full px-4 py-2 border rounded-lg">
            <option value="">Auto-assign</option>
            {providers.map(p => <option key={p._id} value={p._id}>{p.provider_name || 'Provider'} ({p.category}) {p.verified ? '✅' : ''} ⭐{p.rating_avg}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Date *</label>
            <input type="date" {...register('scheduledDate', { required: true })} className="w-full px-4 py-2 border rounded-lg" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Time Slot</label>
            <select {...register('scheduledTime')} className="w-full px-4 py-2 border rounded-lg">
              <option value="09:00-11:00">9 AM - 11 AM</option>
              <option value="11:00-13:00">11 AM - 1 PM</option>
              <option value="14:00-16:00">2 PM - 4 PM</option>
              <option value="16:00-18:00">4 PM - 6 PM</option>
            </select>
          </div>
        </div>
        <input type="text" {...register('address', { required: true })} placeholder="Full Address *" className="w-full px-4 py-2 border rounded-lg" />
        <input type="text" {...register('area', { required: true })} placeholder="Area *" className="w-full px-4 py-2 border rounded-lg" />
        <textarea {...register('notes')} placeholder="Any notes for the provider..." rows={3} className="w-full px-4 py-2 border rounded-lg" />
        <button type="submit" disabled={submitting} className="w-full bg-sahulat text-white py-3 rounded-lg font-medium hover:bg-sahulat-dark transition disabled:opacity-50">
          {submitting ? 'Creating...' : 'Book Now'}
        </button>
      </form>
    </div>
  );
}
