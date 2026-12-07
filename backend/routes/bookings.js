import { Router } from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Counter from '../models/Counter.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

async function generateTrackingNumber() {
  const seq = await Counter.getNextSequence('booking');
  return `SH-2026-${String(seq).padStart(4, '0')}`;
}

router.post('/', protect, authorize('customer'), async (req, res) => {
  const { serviceId, providerId, scheduledDate, scheduledTime, address, area, city, notes } = req.body;

  const service = await Service.findById(serviceId).catch(() => null)
    || await Service.findOne({ service_id: serviceId });
  if (!service) return res.status(404).json({ error: 'Service not found' });

  const trackingNumber = await generateTrackingNumber();

  const booking = await Booking.create({
    trackingNumber,
    customer: req.user._id,
    provider: providerId || undefined,
    service: service._id,
    service_id: service.service_id,
    scheduledDate,
    scheduledTime,
    address: address || req.user.address || 'Karachi',
    area: area || req.user.area,
    city: city || 'Karachi',
    notes,
    amount: service.min_price_pkr || 0,
    quoted_price_pkr: service.min_price_pkr || 0,
    status: 'Pending',
    channel: 'App',
    statusHistory: [{ status: 'Pending', timestamp: new Date() }],
  });

  if (providerId) {
    const notification = await Notification.create({
      user: providerId,
      type: 'new-job',
      title: 'New Booking Request',
      message: `New ${service.service_name} booking #${trackingNumber}`,
      booking: booking._id,
    });
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${providerId}`).emit('notification', notification);
      io.to(`user:${providerId}`).emit('new-job', { booking, service });
    }
  }

  res.status(201).json(booking);
});

router.get('/', protect, async (req, res) => {
  const { status, area, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (req.user.role === 'customer') filter.customer = req.user._id;
  else if (req.user.role === 'provider') filter.provider = req.user._id;

  if (status) filter.status = status;
  if (area) filter.area = area;

  const bookings = await Booking.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Booking.countDocuments(filter);
  res.json({ bookings, total, page: Number(page), pages: Math.ceil(total / limit) });
});

router.get('/track/:trackingNumber', async (req, res) => {
  const booking = await Booking.findOne({ trackingNumber: req.params.trackingNumber })
    || await Booking.findOne({ booking_id: req.params.trackingNumber });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

router.get('/stats', protect, authorize('admin'), async (req, res) => {
  const [totalBookings, byStatus, byArea] = await Promise.all([
    Booking.countDocuments(),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate([{ $group: { _id: '$area', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
  ]);
  res.json({ totalBookings, byStatus, byArea });
});

router.get('/:id', protect, async (req, res) => {
  const booking = await Booking.findById(req.params.id).catch(() => null)
    || await Booking.findOne({ booking_id: req.params.id });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

router.patch('/:id/status', protect, authorize('provider', 'admin'), async (req, res) => {
  const { status, note } = req.body;

  const booking = await Booking.findById(req.params.id).catch(() => null)
    || await Booking.findOne({ booking_id: req.params.id });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  booking.status = status;
  booking.statusHistory.push({ status, timestamp: new Date(), note });

  if (status === 'Cancelled' || status === 'cancelled') {
    booking.cancelledBy = req.user.role;
    booking.cancelReason = note || 'Cancelled';
  }

  await booking.save();

  const io = req.app.get('io');
  if (io && booking.customer) {
    const custId = booking.customer.toString();
    io.to(`user:${custId}`).emit('booking-status', { bookingId: booking._id, status, trackingNumber: booking.trackingNumber || booking.booking_id });
  }

  res.json(booking);
});

router.post('/:id/cancel', protect, authorize('customer'), async (req, res) => {
  const booking = await Booking.findById(req.params.id).catch(() => null);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (['Completed', 'completed', 'Cancelled', 'cancelled'].includes(booking.status)) {
    return res.status(400).json({ error: 'Cannot cancel this booking' });
  }

  booking.status = 'Cancelled';
  booking.cancelledBy = 'customer';
  booking.cancelReason = req.body.reason || 'Cancelled by customer';
  booking.statusHistory.push({ status: 'Cancelled', timestamp: new Date(), note: booking.cancelReason });
  await booking.save();

  res.json(booking);
});

export default router;
