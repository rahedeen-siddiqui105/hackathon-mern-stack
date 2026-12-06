import mongoose from 'mongoose';
import User from './models/User.js';
import Service from './models/Service.js';
import Provider from './models/Provider.js';
import Counter from './models/Counter.js';

const MONGODB_URI = process.env.MONGODB_URI;

const services = [
  { name: 'Electrician', nameUrdu: 'الیکٹریشن', category: 'electrician', description: 'Wiring, switches, faults', basePrice: 1500, unit: 'per visit' },
  { name: 'Plumber', nameUrdu: 'پلمبر', category: 'plumber', description: 'Pipes, taps, drainage', basePrice: 1200, unit: 'per visit' },
  { name: 'AC Repair', nameUrdu: 'اے سی مرمت', category: 'ac-technician', description: 'AC service, gas refill, repair', basePrice: 2500, unit: 'per visit' },
  { name: 'House Cleaning', nameUrdu: 'صفائی', category: 'cleaner', description: 'Deep cleaning, regular cleaning', basePrice: 3000, unit: 'per session' },
  { name: 'Carpenter', nameUrdu: 'بڑھئی', category: 'carpenter', description: 'Furniture repair, doors, cabinets', basePrice: 2000, unit: 'per visit' },
  { name: 'Painter', nameUrdu: 'پینٹر', category: 'painter', description: 'Wall painting, touch-ups', basePrice: 5000, unit: 'per room' },
  { name: 'Home Tutor', nameUrdu: 'ٹیوٹر', category: 'tutor', description: 'Math, Science, English tutoring', basePrice: 8000, unit: 'per month' },
  { name: 'Doctor Visit', nameUrdu: 'ڈاکٹر', category: 'doctor', description: 'General physician home visit', basePrice: 3000, unit: 'per visit' },
  { name: 'Physiotherapy', nameUrdu: 'فزیوتھراپی', category: 'physiotherapist', description: 'Home physiotherapy sessions', basePrice: 2500, unit: 'per session' },
  { name: 'Pest Control', nameUrdu: 'کیڑے مار', category: 'pest-control', description: 'Cockroach, termite, mosquito control', basePrice: 4000, unit: 'per treatment' },
  { name: 'Beautician', nameUrdu: 'بیوٹیشن', category: 'beautician', description: 'Makeup, facial, mehndi', basePrice: 3500, unit: 'per session' },
  { name: 'Mechanic', nameUrdu: 'مکینک', category: 'mechanic', description: 'Car/bike repair at doorstep', basePrice: 2000, unit: 'per visit' },
];

const seedUsers = [
  { name: 'Ayesha Customer', email: 'customer@sahulat.pk', password: 'password123', phone: '03001234567', role: 'customer', address: 'Block 5, Gulshan', area: 'Gulshan-e-Iqbal', city: 'Karachi', walletBalance: 50000 },
  { name: 'Fatima Customer', email: 'fatima@sahulat.pk', password: 'password123', phone: '03009876543', role: 'customer', address: 'DHA Phase 6', area: 'DHA', city: 'Karachi', walletBalance: 25000 },
  { name: 'Ali Provider', email: 'provider@sahulat.pk', password: 'password123', phone: '03112345678', role: 'provider', address: 'Nazimabad', area: 'Nazimabad', city: 'Karachi' },
  { name: 'Usman Provider', email: 'usman@sahulat.pk', password: 'password123', phone: '03115556666', role: 'provider', address: 'Saddar', area: 'Saddar', city: 'Karachi' },
  { name: 'Admin Sahulat', email: 'admin@sahulat.pk', password: 'admin123', phone: '03000000000', role: 'admin', address: 'Sahulat HQ', area: 'Clifton', city: 'Karachi' },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Service.deleteMany({}),
    Provider.deleteMany({}),
    Counter.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Create users (password hashing happens in pre-save hook)
  const users = await User.create(seedUsers);
  console.log(`Created ${users.length} users`);

  // Create services
  const svc = await Service.create(services);
  console.log(`Created ${svc.length} services`);

  // Create provider profiles for provider users
  const ali = users.find(u => u.email === 'provider@sahulat.pk');
  const usman = users.find(u => u.email === 'usman@sahulat.pk');

  await Provider.create([
    { user: ali._id, cnic: '42101-1234567-1', category: 'electrician', experience: 5, bio: 'Certified electrician with 5 years experience', status: 'verified', verifiedAt: new Date(), serviceArea: ['Gulshan-e-Iqbal', 'Nazimabad', 'North Nazimabad'], rating: 4.5, totalReviews: 23 },
    { user: usman._id, cnic: '42101-7654321-2', category: 'plumber', experience: 3, bio: 'Professional plumber, all types of pipe work', status: 'pending', serviceArea: ['DHA', 'Clifton', 'Saddar'] },
  ]);
  console.log('Created provider profiles');

  // Initialize booking counter
  await Counter.create({ _id: 'booking', seq: 0 });

  console.log('\n=== Seed Complete ===');
  console.log('Login credentials:');
  console.log('  Customer: customer@sahulat.pk / password123');
  console.log('  Provider: provider@sahulat.pk / password123');
  console.log('  Admin:    admin@sahulat.pk / admin123');
  console.log('  Admin invite code: SAHULAT-ADMIN-2026');

  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
