import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/Logo';

export default function Login() {
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    try {
      setError(''); setLoading(true);
      const result = await login(data.email, data.password);
      navigate(result.user.role === 'admin' ? '/admin' : result.user.role === 'provider' ? '/provider' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  const fillTestAccount = (role) => {
    const accounts = {
      customer: { email: 'customer@sahulat.pk', password: 'password123' },
      provider: { email: 'provider@sahulat.pk', password: 'password123' },
      admin: { email: 'admin@sahulat.pk', password: 'admin123' },
    };
    setValue('email', accounts[role].email);
    setValue('password', accounts[role].password);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-8 bg-gradient-to-br from-sahulat-light via-white to-sahulat-light">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-6"><Logo size="lg" /></div>

        <div className="bg-white p-8 rounded-3xl shadow-xl shadow-emerald-900/5 border border-gray-100">
          <h1 className="text-2xl font-brand font-bold text-center text-gray-900 mb-1">Welcome back</h1>
          <p className="text-gray-500 text-center mb-6 text-sm">Sign in to continue to Sahulat</p>

          {error && <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl mb-4 text-sm flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
            {error}
          </div>}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">Email</label>
              <input type="email" {...register('email', { required: 'Email is required' })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sahulat focus:border-sahulat focus:bg-white focus:outline-none transition text-sm"
                placeholder="you@example.com" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wide">Password</label>
              <input type="password" {...register('password', { required: 'Password is required' })}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sahulat focus:border-sahulat focus:bg-white focus:outline-none transition text-sm"
                placeholder="••••••••" />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-sahulat text-white py-3 rounded-xl font-semibold hover:bg-sahulat-dark transition shadow-md shadow-emerald-900/10 disabled:opacity-50">
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            New to Sahulat? <Link to="/register" className="text-sahulat font-semibold hover:underline">Create account</Link>
          </p>
        </div>

        <div className="mt-5 bg-white/60 backdrop-blur rounded-2xl p-4 border border-gray-100">
          <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Try a demo account</p>
          <div className="grid grid-cols-3 gap-2">
            {['customer', 'provider', 'admin'].map(r => (
              <button key={r} onClick={() => fillTestAccount(r)}
                className="text-xs bg-sahulat-light text-sahulat-dark font-medium py-2 rounded-lg hover:bg-sahulat hover:text-white transition capitalize">
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
