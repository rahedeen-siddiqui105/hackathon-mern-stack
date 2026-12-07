import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

export default function Home() {
  const { user } = useAuth();

  const categories = [
    { name: 'AC Repair', icon: '❄️', nameUrdu: 'اے سی مرمت', color: 'from-sky-50 to-blue-50' },
    { name: 'Electrician', icon: '⚡', nameUrdu: 'الیکٹریشن', color: 'from-yellow-50 to-amber-50' },
    { name: 'Plumber', icon: '🔧', nameUrdu: 'پلمبر', color: 'from-blue-50 to-indigo-50' },
    { name: 'Deep Cleaning', icon: '🧹', nameUrdu: 'صفائی', color: 'from-emerald-50 to-teal-50' },
    { name: 'Carpenter', icon: '🪚', nameUrdu: 'بڑھئی', color: 'from-orange-50 to-amber-50' },
    { name: 'Pest Control', icon: '🐛', nameUrdu: 'کیڑے مار', color: 'from-lime-50 to-green-50' },
    { name: 'GP Consultation', icon: '🩺', nameUrdu: 'ڈاکٹر', color: 'from-rose-50 to-pink-50' },
    { name: 'Lab Test at Home', icon: '🧪', nameUrdu: 'لیب ٹیسٹ', color: 'from-purple-50 to-violet-50' },
    { name: 'Home Tutor', icon: '📚', nameUrdu: 'ٹیوٹر', color: 'from-cyan-50 to-sky-50' },
    { name: 'Quran Tutor', icon: '📖', nameUrdu: 'قرآن ٹیوٹر', color: 'from-green-50 to-emerald-50' },
    { name: 'Electricity Bill', icon: '💡', nameUrdu: 'بجلی بل', color: 'from-yellow-50 to-orange-50' },
    { name: 'Mobile Top-up', icon: '📱', nameUrdu: 'موبائل بیلنس', color: 'from-indigo-50 to-blue-50' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden hero-gradient text-white">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="dots" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.5" fill="white" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dots)" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <svg width="96" height="96" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <circle cx="18" cy="24" r="14" fill="#60a5fa" fillOpacity="0.95" />
                <circle cx="30" cy="24" r="14" fill="#34d399" fillOpacity="0.9" />
                <path d="M 22 15 A 10 10 0 0 1 22 33 A 10 10 0 0 1 22 15 Z" fill="#059669" opacity="0.5" />
              </svg>
            </div>

            <h1 className="text-5xl md:text-6xl font-brand font-bold mb-3 tracking-tight">Sahulat</h1>
            <p className="font-urdu text-3xl md:text-4xl mb-6 opacity-95">سہولت</p>

            <p className="text-xl md:text-2xl mb-3 font-medium opacity-95">One app for everyday services</p>
            <p className="text-base md:text-lg mb-10 opacity-80 max-w-xl mx-auto">
              Book trusted home services, health visits, bill payments & tutoring across Karachi — in minutes.
            </p>

            {user ? (
              <Link to="/dashboard" className="inline-flex items-center gap-2 bg-white text-sahulat-dark px-8 py-4 rounded-2xl font-semibold text-lg hover:shadow-2xl transition shadow-lg">
                Go to Dashboard
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </Link>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/register" className="inline-flex items-center justify-center gap-2 bg-white text-sahulat-dark px-8 py-4 rounded-2xl font-semibold hover:shadow-2xl transition shadow-lg">
                  Get Started Free
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </Link>
                <Link to="/login" className="inline-flex items-center justify-center border-2 border-white/70 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-white/10 transition backdrop-blur">
                  Sign In
                </Link>
              </div>
            )}

            <div className="grid grid-cols-3 gap-6 md:gap-12 mt-12 pt-8 border-t border-white/20 max-w-2xl mx-auto">
              {[
                { num: '180+', label: 'Verified Providers' },
                { num: '8,000+', label: 'Bookings Completed' },
                { num: '4.5★', label: 'Average Rating' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-2xl md:text-3xl font-bold">{s.num}</p>
                  <p className="text-xs md:text-sm opacity-80">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <p className="text-sahulat text-sm font-semibold uppercase tracking-wider mb-2">Our Services</p>
          <h2 className="text-3xl md:text-4xl font-brand font-bold text-gray-900 mb-2">What do you need today?</h2>
          <p className="font-urdu text-xl text-gray-500">ہماری خدمات</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {categories.map(c => (
            <Link key={c.name} to={user ? '/book' : '/register'}
              className={`group bg-gradient-to-br ${c.color} border border-gray-100 rounded-2xl p-5 text-center card-hover`}>
              <div className="text-4xl mb-3 transform group-hover:scale-110 transition">{c.icon}</div>
              <p className="font-semibold text-gray-800 text-sm">{c.name}</p>
              <p className="text-xs text-gray-500 font-urdu mt-1">{c.nameUrdu}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gradient-to-br from-sahulat-light to-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sahulat text-sm font-semibold uppercase tracking-wider mb-2">How it Works</p>
            <h2 className="text-3xl md:text-4xl font-brand font-bold text-gray-900 mb-2">Book in 3 simple steps</h2>
            <p className="font-urdu text-xl text-gray-500">تین آسان مراحل</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Choose Service', desc: 'Browse 17 service types and pick what you need', icon: '🔍' },
              { step: '02', title: 'Book & Pay', desc: 'Pick a time slot and pay securely from your Sahulat Wallet', icon: '📅' },
              { step: '03', title: 'Track Live', desc: 'Real-time updates until the job is marked complete', icon: '📍' },
            ].map(s => (
              <div key={s.step} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 card-hover relative">
                <div className="absolute top-6 right-6 text-5xl font-brand font-bold text-sahulat-light">{s.step}</div>
                <div className="w-14 h-14 logo-gradient rounded-2xl flex items-center justify-center text-3xl mb-4 shadow-lg shadow-emerald-900/10">{s.icon}</div>
                <h3 className="font-bold text-xl text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { icon: '✅', title: 'Verified Providers', desc: 'ID-checked professionals' },
            { icon: '💳', title: 'Secure Wallet', desc: 'Pay safely from Sahulat Wallet' },
            { icon: '⚡', title: 'Real-time Updates', desc: 'Live tracking via Socket.IO' },
            { icon: '🇵🇰', title: 'Made for Pakistan', desc: 'Roman Urdu + English support' },
          ].map(f => (
            <div key={f.title} className="text-center p-6">
              <div className="text-4xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-gray-800">
            <Logo size="md" light />
            <p className="text-sm">One app for everyday services in Karachi</p>
          </div>
          <div className="pt-6 text-center text-xs space-y-1">
            <p>FemHack 2026 × Saylani IT • Built with MERN + Socket.IO</p>
            <p className="text-gray-500">AI tools used: Claude Code (Anthropic) • Synthetic data for demonstration</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
