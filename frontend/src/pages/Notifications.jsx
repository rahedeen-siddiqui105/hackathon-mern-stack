import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Notifications() {
  const { API } = useAuth();
  const { setUnreadCount } = useSocket();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    API.get('/notifications').then(r => {
      setNotifications(r.data.notifications);
      setUnreadCount(r.data.unreadCount);
    });
  }, []);

  const markRead = async (id) => {
    await API.patch(`/notifications/${id}/read`);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllRead = async () => {
    await API.patch('/notifications/read-all');
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <button onClick={markAllRead} className="text-sm text-sahulat hover:underline">Mark all read</button>
      </div>
      {notifications.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center text-gray-400">No notifications yet 🔔</div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n._id} onClick={() => !n.isRead && markRead(n._id)}
              className={`bg-white border rounded-xl p-4 cursor-pointer transition ${!n.isRead ? 'border-sahulat bg-sahulat-light' : ''}`}>
              <div className="flex items-center justify-between">
                <p className="font-medium">{n.title}</p>
                <span className="text-xs text-gray-400">{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              <p className="text-sm text-gray-600 mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
