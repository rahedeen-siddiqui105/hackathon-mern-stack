import { Router } from 'express';
import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import Counter from '../models/Counter.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ error: 'Invalid id' });

// Generate tracking number: SH-2026-0001
async function generateTrackingNumber() {
  const seq = await Counter.getNextSequence('booking');
  return `SH-2026-${String(seq).padStart(4, '0')}`;
}

// POST /api/bookings - Customer creates a booking
router.post('/', protect, authorize('customer'), async (req, res) => {
  const { serviceId, providerId, scheduledDate, scheduledTime, address, area, city, notes } = req.body;

  const service = await Service.findById(serviceId);
  if (!service) return res.status(404).json({ error: 'Service not found' });

  const trackingNumber = await generateTrackingNumber();

  const booking = await Booking.create({
    trackingNumber,
    customer: req.user._id,
    provider: providerId || undefined,
    service: serviceId,
    scheduledDate,
    scheduledTime,
    address: address || req.user.address,
    area: area || req.user.area,
    city: city || 'Karachi',
    notes,
    amount: service.basePrice,
  });

  // Notify provider if assigned
  if (providerId) {
    const notification = await Notification.create({
      user: providerId,
      type: 'new-job',
      title: 'New Booking Request',
      message: `New ${service.name} booking #${trackingNumber}`,
      booking: booking._id,
    });
    // Socket emission handled in app.js
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${providerId}`).emit('notification', notification);
      io.to(`user:${providerId}`).emit('new-job', { booking, service });
    }
  }

  await booking.populate(['service', 'customer']);
  res.status(201).json(booking);
});

// GET /api/bookings - List bookings (filtered by role)
router.get('/', protect, async (req, res) => {
  const { status, category, area, page = 1, limit = 20 } = req.query;
  const filter = {};

  // Role-based filtering
  if (req.user.role === 'customer') filter.customer = req.user._id;
  else if (req.user.role === 'provider') filter.provider = req.user._id;
  // admin sees all

  if (status) filter.status = status;
  if (area) filter.area = area;

  const bookings = await Booking.find(filter)
    .populate('service', 'name category basePrice')
    .populate('customer', 'name email phone')
    .populate('provider', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Booking.countDocuments(filter);
  res.json({ bookings, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// GET /api/bookings/:id
router.get('/:id', protect, validId, async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('service')
    .populate('customer', 'name email phone address')
    .populate('provider', 'name email phone');

  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  // Ownership check: customer or provider or admin
  if (req.user.role === 'customer' && booking.customer._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Not your booking' });
  }
  if (req.user.role === 'provider' && booking.provider?._id?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Not your booking' });
  }

  res.json(booking);
});

// PATCH /api/bookings/:id/status - Update booking status
router.patch('/:id/status', protect, authorize('provider', 'admin'), validId, async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['accepted', 'on-the-way', 'in-progress', 'completed', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  // Provider can only update their own bookings
  if (req.user.role === 'provider' && booking.provider?.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Not your booking' });
  }

  // If accepting and no provider assigned, assign current provider
  if (status === 'accepted' && !booking.provider) {
    booking.provider = req.user._id;
  }

  booking.status = status;
  booking.statusHistory.push({ status, timestamp: new Date(), note });

  if (status === 'cancelled') {
    booking.cancelledBy = req.user.role;
    booking.cancelReason = note || 'Cancelled';
  }

  await booking.save();
  await booking.populate(['service', 'customer', 'provider']);

  // Notify customer of status change
  const notification = await Notification.create({
    user: booking.customer._id || booking.customer,
    type: status === 'completed' ? 'booking-completed' : status === 'cancelled' ? 'booking-cancelled' : 'booking-status',
    title: `Booking ${status.replace('-', ' ')}`,
    message: `Your booking #${booking.trackingNumber} is now ${status.replace('-', ' ')}`,
    booking: booking._id,
  });

  const io = req.app.get('io');
  if (io) {
    const custId = booking.customer._id?.toString() || booking.customer.toString();
    io.to(`user:${custId}`).emit('notification', notification);
    io.to(`user:${custId}`).emit('booking-status', { bookingId: booking._id, status, trackingNumber: booking.trackingNumber });
  }

  res.json(booking);
});

// POST /api/bookings/:id/cancel - Customer cancels booking
router.post('/:id/cancel', protect, authorize('customer'), validId, async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Not your booking' });
  }
  if (['completed', 'cancelled'].includes(booking.status)) {
    return res.status(400).json({ error: 'Cannot cancel this booking' });
  }

  booking.status = 'cancelled';
  booking.cancelledBy = 'customer';
  booking.cancelReason = req.body.reason || 'Cancelled by customer';
  booking.statusHistory.push({ status: 'cancelled', timestamp: new Date(), note: booking.cancelReason });
  await booking.save();

  res.json(booking);
});

// GET /api/bookings/track/:trackingNumber - Public tracking
router.get('/track/:trackingNumber', async (req, res) => {
  const booking = await Booking.findOne({ trackingNumber: req.params.trackingNumber })
    .select('trackingNumber status statusHistory scheduledDate service area')
    .populate('service', 'name category');
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

export default router;
