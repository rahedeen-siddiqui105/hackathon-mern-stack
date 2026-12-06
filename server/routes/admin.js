import { Router } from 'express';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import User from '../models/User.js';
import Provider from '../models/Provider.js';
import Service from '../models/Service.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/stats - Dashboard stats
router.get('/stats', protect, authorize('admin'), async (req, res) => {
  const [totalBookings, totalUsers, totalProviders, totalRevenue] = await Promise.all([
    Booking.countDocuments(),
    User.countDocuments(),
    Provider.countDocuments(),
    Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);

  const bookingsByStatus = await Booking.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const bookingsByCategory = await Booking.aggregate([
    { $lookup: { from: 'services', localField: 'service', foreignField: '_id', as: 'svc' } },
    { $unwind: '$svc' },
    { $group: { _id: '$svc.category', count: { $sum: 1 } } },
  ]);

  const bookingsByArea = await Booking.aggregate([
    { $group: { _id: '$area', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);

  const recentBookings = await Booking.find()
    .populate('service', 'name category')
    .populate('customer', 'name')
    .populate('provider', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  res.json({
    totalBookings,
    totalUsers,
    totalProviders,
    totalRevenue: totalRevenue[0]?.total || 0,
    bookingsByStatus: Object.fromEntries(bookingsByStatus.map(b => [b._id, b.count])),
    bookingsByCategory,
    bookingsByArea,
    recentBookings,
  });
});

// GET /api/admin/users - List all users with search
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

export default router;
