import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const dashboardLink = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/dashboard';

  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sahulat rounded-full flex items-center justify-center text-white font-bold text-sm">S</div>
          <span className="text-xl font-bold text-gray-800">Sahulat</span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to={dashboardLink} className="text-sm text-gray-600 hover:text-sahulat">Dashboard</Link>
              <Link to="/notifications" className="relative text-sm text-gray-600 hover:text-sahulat">
                🔔 {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-3 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{unreadCount}</span>
                )}
              </Link>
              <span className="text-xs bg-sahulat-light text-sahulat px-2 py-1 rounded-full capitalize">{user.role}</span>
              <span className="text-sm text-gray-700">{user.name}</span>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:text-red-700">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-sahulat">Login</Link>
              <Link to="/register" className="bg-sahulat text-white px-4 py-2 rounded-lg text-sm hover:bg-sahulat-dark">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
