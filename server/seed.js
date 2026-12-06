import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './db.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(__dirname, '..', 'data');

async function parseCSV(filename) {
  const rows = [];
  const rl = createInterface({ input: createReadStream(resolve(DATA_DIR, filename)) });
  let headers = null;
  for await (const line of rl) {
    if (!headers) { headers = line.split(','); continue; }
    const vals = [];
    let cur = '', inQuote = false;
    for (const ch of line) {
      if (ch === '"') { inQuote = !inQuote; continue; }
      if (ch === ',' && !inQuote) { vals.push(cur); cur = ''; continue; }
      cur += ch;
    }
    vals.push(cur);
    const obj = {};
    headers.forEach((h, i) => obj[h] = vals[i] ?? '');
    rows.push(obj);
  }
  return rows;
}

async function seed() {
  console.log('Connecting to MongoDB...');
  await connectDB();
  const db = mongoose.connection.db;

  // 1. Test users
  console.log('Seeding test users...');
  const usersCol = db.collection('users');
  await usersCol.deleteMany({});
  const adminHash = await bcrypt.hash('admin123', 12);
  const userHash = await bcrypt.hash('password123', 12);
  await usersCol.insertMany([
    { name: 'Admin User', email: 'admin@sahulat.pk', password: adminHash, phone: '0300-1234567', role: 'admin', walletBalance: 50000, area: 'Gulshan-e-Iqbal', city: 'Karachi', isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { name: 'Ayesha Customer', email: 'customer@sahulat.pk', password: userHash, phone: '0321-9876543', role: 'customer', walletBalance: 5000, area: 'DHA', city: 'Karachi', isActive: true, createdAt: new Date(), updatedAt: new Date() },
    { name: 'Ali Provider', email: 'provider@sahulat.pk', password: userHash, phone: '0333-5551234', role: 'provider', walletBalance: 8000, area: 'PECHS', city: 'Karachi', isActive: true, createdAt: new Date(), updatedAt: new Date() },
  ]);
  console.log('  3 test users inserted');

  // 2. Services
  console.log('Seeding services...');
  const servicesCol = db.collection('services');
  await servicesCol.deleteMany({});
  const services = await parseCSV('services.csv');
  services.forEach(s => { s.min_price_pkr = Number(s.min_price_pkr); s.max_price_pkr = Number(s.max_price_pkr); });
  await servicesCol.insertMany(services);
  console.log(`  ${services.length} services inserted`);

  // 3. Customers
  console.log('Seeding customers...');
  const customersCol = db.collection('customers');
  await customersCol.deleteMany({});
  const customers = await parseCSV('customers.csv');
  await customersCol.insertMany(customers);
  console.log(`  ${customers.length} customers inserted`);

  // 4. Providers
  console.log('Seeding providers...');
  const providersCol = db.collection('providers');
  await providersCol.deleteMany({});
  const providers = await parseCSV('providers.csv');
  providers.forEach(p => {
    p.rating_avg = Number(p.rating_avg);
    p.years_experience = Number(p.years_experience);
    p.verified = p.verified === 'True';
    p.areas_served = p.areas_served ? p.areas_served.split(';') : [];
  });
  await providersCol.insertMany(providers);
  console.log(`  ${providers.length} providers inserted`);

  // 5. Bookings
  console.log('Seeding bookings...');
  const bookingsCol = db.collection('bookings');
  await bookingsCol.deleteMany({});
  const bookings = await parseCSV('bookings.csv');
  bookings.forEach(b => { b.quoted_price_pkr = Number(b.quoted_price_pkr); });
  // Insert in batches of 1000
  for (let i = 0; i < bookings.length; i += 1000) {
    await bookingsCol.insertMany(bookings.slice(i, i + 1000));
    console.log(`  ${Math.min(i + 1000, bookings.length)}/${bookings.length} bookings...`);
  }

  // 6. Payments
  console.log('Seeding payments...');
  const paymentsCol = db.collection('payments');
  await paymentsCol.deleteMany({});
  const payments = await parseCSV('payments.csv');
  payments.forEach(p => {
    p.amount_pkr = Number(p.amount_pkr);
    p.is_flagged_fraud = p.is_flagged_fraud === '1';
  });
  for (let i = 0; i < payments.length; i += 1000) {
    await paymentsCol.insertMany(payments.slice(i, i + 1000));
    console.log(`  ${Math.min(i + 1000, payments.length)}/${payments.length} payments...`);
  }

  // 7. Reviews
  console.log('Seeding reviews...');
  const reviewsCol = db.collection('reviews');
  await reviewsCol.deleteMany({});
  const reviews = await parseCSV('reviews.csv');
  reviews.forEach(r => { r.rating = Number(r.rating); });
  for (let i = 0; i < reviews.length; i += 1000) {
    await reviewsCol.insertMany(reviews.slice(i, i + 1000));
    console.log(`  ${Math.min(i + 1000, reviews.length)}/${reviews.length} reviews...`);
  }

  // 8. Provider Availability
  console.log('Seeding provider availability...');
  const availCol = db.collection('provideravailabilities');
  await availCol.deleteMany({});
  const avail = await parseCSV('provider_availability.csv');
  for (let i = 0; i < avail.length; i += 1000) {
    await availCol.insertMany(avail.slice(i, i + 1000));
    console.log(`  ${Math.min(i + 1000, avail.length)}/${avail.length} slots...`);
  }

  // 9. Booking counter
  const countersCol = db.collection('counters');
  await countersCol.deleteMany({});
  await countersCol.insertOne({ _id: 'booking', seq: 9000 });
  console.log('  Booking counter set to 9000');

  // 10. Create indexes
  console.log('Creating indexes...');
  await customersCol.createIndex({ customer_id: 1 }, { unique: true });
  await providersCol.createIndex({ provider_id: 1 }, { unique: true });
  await bookingsCol.createIndex({ booking_id: 1 }, { unique: true });
  await bookingsCol.createIndex({ customer_id: 1 });
  await bookingsCol.createIndex({ provider_id: 1 });
  await bookingsCol.createIndex({ status: 1 });
  await paymentsCol.createIndex({ payment_id: 1 }, { unique: true });
  await paymentsCol.createIndex({ booking_id: 1 });
  await reviewsCol.createIndex({ booking_id: 1 });
  await availCol.createIndex({ provider_id: 1, date: 1 });
  console.log('  Indexes created');

  console.log('\nSeed complete!');
  console.log(`  Services: ${services.length}`);
  console.log(`  Customers: ${customers.length}`);
  console.log(`  Providers: ${providers.length}`);
  console.log(`  Bookings: ${bookings.length}`);
  console.log(`  Payments: ${payments.length}`);
  console.log(`  Reviews: ${reviews.length}`);
  console.log(`  Availability slots: ${avail.length}`);
  console.log(`  Test users: 3`);
  console.log('\nTest accounts:');
  console.log('  Admin:    admin@sahulat.pk / admin123');
  console.log('  Customer: customer@sahulat.pk / password123');
  console.log('  Provider: provider@sahulat.pk / password123');

  process.exit(0);
}

seed().catch(e => { console.error('Seed failed:', e); process.exit(1); });
