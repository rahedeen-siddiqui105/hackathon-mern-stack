import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Logo from '../Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const dashboardLink = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/dashboard';

  const roleStyle = {
    admin: 'bg-amber-100 text-amber-700',
    provider: 'bg-blue-100 text-blue-700',
    customer: 'bg-sahulat-light text-sahulat-dark',
  }[user?.role] || 'bg-gray-100 text-gray-600';

  return (
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="transition hover:opacity-90">
          <Logo size="md" withTagline />
        </Link>

        <div className="flex items-center gap-3 md:gap-5">
          {user ? (
            <>
              <Link to={dashboardLink} className="hidden sm:inline text-sm font-medium text-gray-600 hover:text-sahulat transition">Dashboard</Link>

              <Link to="/notifications" className="relative text-gray-500 hover:text-sahulat transition" title="Notifications">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0118 14.17V11a6 6 0 10-12 0v3.17c0 .53-.21 1.04-.59 1.42L4 17h5m6 0a3 3 0 11-6 0" /></svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center ring-2 ring-white">{unreadCount}</span>
                )}
              </Link>

              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize ${roleStyle}`}>{user.role}</span>

              <div className="hidden md:flex items-center gap-2">
                <div className="w-8 h-8 bg-sahulat-light rounded-full flex items-center justify-center text-sahulat-dark font-bold text-sm">
                  {user.name?.charAt(0)?.toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700">{user.name?.split(' ')[0]}</span>
              </div>

              <button onClick={handleLogout} className="text-sm font-medium text-gray-500 hover:text-red-600 transition">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-sahulat transition">Login</Link>
              <Link to="/register" className="bg-sahulat text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-sahulat-dark transition shadow-sm hover:shadow-md">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
