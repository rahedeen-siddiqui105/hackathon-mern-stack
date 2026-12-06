import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './db.js';

async function seed() {
  await connectDB();
  const db = mongoose.connection.db;

  const usersCol = db.collection('users');
  const existingAdmin = await usersCol.findOne({ email: 'admin@sahulat.pk' });
  if (!existingAdmin) {
    const hash = await bcrypt.hash('admin123', 12);
    const custHash = await bcrypt.hash('password123', 12);

    await usersCol.insertMany([
      { name: 'Admin User', email: 'admin@sahulat.pk', password: hash, phone: '0300-1234567', role: 'admin', walletBalance: 50000, area: 'Gulshan-e-Iqbal', city: 'Karachi', isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Ayesha Customer', email: 'customer@sahulat.pk', password: custHash, phone: '0321-9876543', role: 'customer', walletBalance: 5000, area: 'DHA', city: 'Karachi', isActive: true, createdAt: new Date(), updatedAt: new Date() },
      { name: 'Ali Provider', email: 'provider@sahulat.pk', password: custHash, phone: '0333-5551234', role: 'provider', walletBalance: 8000, area: 'PECHS', city: 'Karachi', isActive: true, createdAt: new Date(), updatedAt: new Date() },
    ]);
    console.log('Test users seeded');
  } else {
    console.log('Test users already exist');
  }

  const countersCol = db.collection('counters');
  await countersCol.updateOne(
    { _id: 'booking' },
    { $set: { seq: 9000 } },
    { upsert: true }
  );
  console.log('Booking counter set to 9000');

  console.log('Seed complete. Data pack records loaded via Atlas.');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
