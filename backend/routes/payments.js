import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// POST /api/payments - Pay for a booking from wallet (idempotent)
router.post('/', protect, authorize('customer'), async (req, res) => {
  const { bookingId, idempotencyKey } = req.body;
  if (!bookingId) return res.status(400).json({ error: 'bookingId required' });

  // Generate idempotency key if not provided
  const idemKey = idempotencyKey || `pay-${bookingId}-${req.user._id}`;

  // Check if payment already exists with this idempotency key (prevents double charge)
  const existing = await Payment.findOne({ idempotencyKey: idemKey });
  if (existing) return res.json({ payment: existing, message: 'Payment already processed (idempotent)' });

  const booking = await Booking.findById(bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  if (booking.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Not your booking' });
  }
  if (booking.isPaid) return res.status(400).json({ error: 'Booking already paid' });

  // Check wallet balance
  const user = await User.findById(req.user._id);
  if (user.walletBalance < booking.amount) {
    return res.status(400).json({ error: 'Insufficient wallet balance' });
  }

  // Deduct from wallet
  const balanceBefore = user.walletBalance;
  user.walletBalance -= booking.amount;
  await user.save();

  // Create payment record
  const payment = await Payment.create({
    booking: booking._id,
    customer: req.user._id,
    amount: booking.amount,
    status: 'completed',
    idempotencyKey: idemKey,
    transactionId: `TXN-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    balanceBefore,
    balanceAfter: user.walletBalance,
  });

  // Mark booking as paid
  booking.isPaid = true;
  booking.paymentId = payment._id;
  await booking.save();

  res.status(201).json({ payment, walletBalance: user.walletBalance });
});

// GET /api/payments - List user's payments
router.get('/', protect, async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { customer: req.user._id };
  const payments = await Payment.find(filter)
    .populate({ path: 'booking', select: 'trackingNumber status service', populate: { path: 'service', select: 'name' } })
    .sort({ createdAt: -1 });
  res.json(payments);
});

// GET /api/payments/:id/receipt - Receipt for a payment
router.get('/:id/receipt', protect, async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate({ path: 'booking', populate: [{ path: 'service' }, { path: 'customer', select: 'name email phone' }, { path: 'provider', select: 'name phone' }] });
  if (!payment) return res.status(404).json({ error: 'Payment not found' });
  if (req.user.role !== 'admin' && payment.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: 'Not your payment' });
  }
  res.json(payment);
});

// GET /api/payments/wallet/balance
router.get('/wallet/balance', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('walletBalance');
  res.json({ walletBalance: user.walletBalance });
});

export default router;
