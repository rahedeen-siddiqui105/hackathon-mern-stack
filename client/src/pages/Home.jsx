import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  const categories = [
    { name: 'AC Repair', icon: '❄️', nameUrdu: 'اے سی مرمت' },
    { name: 'Electrician', icon: '⚡', nameUrdu: 'الیکٹریشن' },
    { name: 'Plumber', icon: '🔧', nameUrdu: 'پلمبر' },
    { name: 'Deep Cleaning', icon: '🧹', nameUrdu: 'صفائی' },
    { name: 'Carpenter', icon: '🪚', nameUrdu: 'بڑھئی' },
    { name: 'Pest Control', icon: '🐛', nameUrdu: 'کیڑے مار' },
    { name: 'GP Consultation', icon: '🩺', nameUrdu: 'ڈاکٹر' },
    { name: 'Lab Test at Home', icon: '🧪', nameUrdu: 'لیب ٹیسٹ' },
    { name: 'Home Tutor', icon: '📚', nameUrdu: 'ٹیوٹر' },
    { name: 'Quran Tutor', icon: '📖', nameUrdu: 'قرآن ٹیوٹر' },
    { name: 'Electricity Bill', icon: '💡', nameUrdu: 'بجلی بل' },
    { name: 'Mobile Top-up', icon: '📱', nameUrdu: 'موبائل بیلنس' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-sahulat to-sahulat-dark text-white py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">سہولت — Sahulat</h1>
          <p className="text-xl mb-2 opacity-90">One app for everyday services</p>
          <p className="text-lg mb-8 opacity-80">Book trusted home services, health visits & more in Karachi</p>
          {user ? (
            <Link to="/dashboard" className="bg-white text-sahulat px-8 py-3 rounded-xl font-semibold text-lg hover:shadow-lg transition">Go to Dashboard</Link>
          ) : (
            <div className="flex gap-4 justify-center">
              <Link to="/register" className="bg-white text-sahulat px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition">Get Started</Link>
              <Link to="/login" className="border-2 border-white text-white px-8 py-3 rounded-xl font-semibold hover:bg-white/10 transition">Sign In</Link>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center mb-8">Our Services — ہماری خدمات</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map(c => (
            <Link key={c.name} to={user ? '/book' : '/register'} className="bg-white border rounded-2xl p-6 text-center hover:shadow-lg hover:border-sahulat transition">
              <p className="text-4xl mb-2">{c.icon}</p>
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-gray-500 font-urdu">{c.nameUrdu}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-8">How it Works — کیسے کام کرتا ہے</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Choose Service', desc: 'Browse and select the service you need', icon: '🔍' },
              { step: '2', title: 'Book & Pay', desc: 'Pick a time, pay securely from your wallet', icon: '📅' },
              { step: '3', title: 'Track Live', desc: 'Real-time updates until job is completed', icon: '📍' },
            ].map(s => (
              <div key={s.step} className="bg-white rounded-2xl p-6 text-center">
                <div className="w-12 h-12 bg-sahulat-light rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">{s.icon}</div>
                <h3 className="font-semibold mb-1">Step {s.step}: {s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 text-center">
        <p className="font-bold text-lg mb-1">Sahulat — سہولت</p>
        <p className="text-sm text-gray-400">FemHack 2026 × Saylani IT • Built with MERN + Socket.IO</p>
        <p className="text-xs text-gray-500 mt-2">AI tools used: Claude Code (Anthropic)</p>
      </footer>
    </div>
  );
}
