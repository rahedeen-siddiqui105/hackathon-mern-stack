import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { register: reg, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: 'customer' } });
  const { register: authRegister } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const role = watch('role');

  const onSubmit = async (data) => {
    try {
      setError('');
      await authRegister(data);
      navigate(data.role === 'provider' ? '/provider' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-8">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-2">Join Sahulat</h1>
        <p className="text-gray-500 text-center mb-6">Create your account</p>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">I am a</label>
            <select {...reg('role')} className="w-full px-4 py-2 border rounded-lg">
              <option value="customer">Customer</option>
              <option value="provider">Service Provider</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <input type="text" {...reg('name', { required: 'Name required' })} placeholder="Full Name" className="w-full px-4 py-2 border rounded-lg" />
          <input type="email" {...reg('email', { required: 'Email required' })} placeholder="Email" className="w-full px-4 py-2 border rounded-lg" />
          <input type="password" {...reg('password', { required: true, minLength: { value: 6, message: 'Min 6 chars' } })} placeholder="Password" className="w-full px-4 py-2 border rounded-lg" />
          <input type="tel" {...reg('phone')} placeholder="Phone (03xx)" className="w-full px-4 py-2 border rounded-lg" />
          <input type="text" {...reg('area')} placeholder="Area (e.g. Gulshan)" className="w-full px-4 py-2 border rounded-lg" />

          {role === 'provider' && (
            <>
              <input type="text" {...reg('cnic', { required: 'CNIC required for providers' })} placeholder="CNIC (42101-1234567-1)" className="w-full px-4 py-2 border rounded-lg" />
              <select {...reg('category')} className="w-full px-4 py-2 border rounded-lg">
                <option value="">Select Category</option>
                {['electrician','plumber','carpenter','painter','cleaner','mechanic','tutor','doctor','nurse','physiotherapist','beautician','tailor','ac-technician','pest-control'].map(c => (
                  <option key={c} value={c}>{c.replace('-', ' ')}</option>
                ))}
              </select>
            </>
          )}
          {role === 'admin' && (
            <input type="text" {...reg('inviteCode', { required: 'Invite code required' })} placeholder="Admin Invite Code" className="w-full px-4 py-2 border rounded-lg" />
          )}

          <button type="submit" className="w-full bg-sahulat text-white py-2 rounded-lg font-medium hover:bg-sahulat-dark transition">Create Account</button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">Already have an account? <Link to="/login" className="text-sahulat hover:underline">Sign In</Link></p>
      </div>
    </div>
  );
}
