import { Router } from 'express';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Customer from '../models/Customer.js';
import Service from '../models/Service.js';
import Review from '../models/Review.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/stats', protect, authorize('admin'), async (req, res) => {
  const [totalBookings, totalUsers, totalProviders, totalCustomers, totalServices, totalReviews] = await Promise.all([
    Booking.countDocuments(),
    User.countDocuments(),
    Provider.countDocuments(),
    Customer.countDocuments(),
    Service.countDocuments(),
    Review.countDocuments(),
  ]);

  const totalRevenue = await Payment.aggregate([
    { $group: { _id: null, total: { $sum: { $ifNull: ['$amount_pkr', '$amount'] } } } },
  ]);

  const bookingsByStatus = await Booking.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const bookingsByArea = await Booking.aggregate([
    { $group: { _id: '$area', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);

  const paymentsByMethod = await Payment.aggregate([
    { $group: { _id: '$method', count: { $sum: 1 }, total: { $sum: { $ifNull: ['$amount_pkr', '$amount'] } } } },
    { $sort: { total: -1 } },
  ]);

  const ratingDistribution = await Review.aggregate([
    { $group: { _id: '$rating', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  const recentBookings = await Booking.find().sort({ createdAt: -1 }).limit(10);

  const fraudPayments = await Payment.countDocuments({ is_flagged_fraud: true });

  res.json({
    totalBookings,
    totalUsers,
    totalProviders,
    totalCustomers,
    totalServices,
    totalReviews,
    totalRevenue: totalRevenue[0]?.total || 0,
    fraudPayments,
    bookingsByStatus: Object.fromEntries(bookingsByStatus.map(b => [b._id, b.count])),
    bookingsByArea,
    paymentsByMethod,
    ratingDistribution,
    recentBookings,
  });
});

router.get('/users', protect, authorize('admin'), async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await User.countDocuments(filter);
  res.json({ users, total });
});

router.get('/customers', protect, authorize('admin'), async (req, res) => {
  const { area, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (area) filter.area = area;
  if (search) filter.$or = [
    { full_name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { customer_id: { $regex: search, $options: 'i' } },
  ];
  const customers = await Customer.find(filter).sort({ signup_date: -1 }).skip((page - 1) * limit).limit(Number(limit));
  const total = await Customer.countDocuments(filter);
  res.json({ customers, total, page: Number(page), pages: Math.ceil(total / limit) });
});

router.get('/payments', protect, authorize('admin'), async (req, res) => {
  const { method, flagged, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (method) filter.method = method;
  if (flagged === 'true') filter.is_flagged_fraud = true;
  const payments = await Payment.find(filter).sort({ paid_at: -1 }).skip((page - 1) * limit).limit(Number(limit));
  const total = await Payment.countDocuments(filter);
  res.json({ payments, total, page: Number(page), pages: Math.ceil(total / limit) });
});

export default router;
