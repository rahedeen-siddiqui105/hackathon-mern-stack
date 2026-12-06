import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import Provider from '../models/Provider.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Multer config for document uploads (store in memory, upload to Cloudinary later)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    cb(null, allowed.includes(file.mimetype));
  },
});

// POST /api/providers/apply - Apply as provider with document upload
router.post('/apply', protect, upload.array('documents', 5), async (req, res) => {
  // Check if already a provider
  const existing = await Provider.findOne({ user: req.user._id });
  if (existing) return res.status(400).json({ error: 'You already have a provider application' });

  const { cnic, category, experience, bio, serviceArea } = req.body;

  // For now, store placeholder URLs (Cloudinary integration would go here)
  const documentUrls = (req.files || []).map((f, i) => `/uploads/doc-${req.user._id}-${i}-${Date.now()}.${f.mimetype.split('/')[1]}`);

  // Update user role to provider
  await User.findByIdAndUpdate(req.user._id, { role: 'provider' });

  const provider = await Provider.create({
    user: req.user._id,
    cnic,
    category,
    experience: Number(experience) || 0,
    bio,
    documents: documentUrls,
    serviceArea: serviceArea ? (Array.isArray(serviceArea) ? serviceArea : serviceArea.split(',').map(s => s.trim())) : [],
  });

  res.status(201).json(provider);
});

// GET /api/providers - List verified providers (public) or all (admin)
router.get('/', async (req, res) => {
  const { category, area, status } = req.query;
  const filter = {};

  // If not admin, only show verified
  if (status === 'all') {
    // admin view
  } else if (status) {
    filter.status = status;
  } else {
    filter.status = 'verified';
  }

  if (category) filter.category = category;
  if (area) filter.serviceArea = area;

  const providers = await Provider.find(filter)
    .populate('user', 'name email phone area city');
  res.json(providers);
});

// GET /api/providers/:id
router.get('/:id', async (req, res) => {
  const provider = await Provider.findById(req.params.id)
    .populate('user', 'name email phone area city');
  if (!provider) return res.status(404).json({ error: 'Provider not found' });
  res.json(provider);
});

// PATCH /api/providers/:id/verify - Admin verifies or rejects provider
router.patch('/:id/verify', protect, authorize('admin'), async (req, res) => {
  const { action, rejectionReason } = req.body; // action: 'verify' or 'reject'

  const provider = await Provider.findById(req.params.id);
  if (!provider) return res.status(404).json({ error: 'Provider not found' });

  if (action === 'verify') {
    provider.status = 'verified';
    provider.verifiedAt = new Date();
    provider.verifiedBy = req.user._id;

    await Notification.create({
      user: provider.user,
      type: 'provider-verified',
      title: 'Application Approved',
      message: 'Your provider application has been verified! You can now receive bookings.',
    });
  } else if (action === 'reject') {
    provider.status = 'rejected';
    provider.rejectionReason = rejectionReason || 'Application rejected';

    await Notification.create({
      user: provider.user,
      type: 'provider-rejected',
      title: 'Application Rejected',
      message: `Your provider application was rejected. Reason: ${provider.rejectionReason}`,
    });
  } else {
    return res.status(400).json({ error: 'action must be verify or reject' });
  }

  await provider.save();

  const io = req.app.get('io');
  if (io) io.to(`user:${provider.user}`).emit('provider-status', { status: provider.status });

  res.json(provider);
});

// PATCH /api/providers/availability - Toggle availability
router.patch('/availability', protect, authorize('provider'), async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id });
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });
  provider.isAvailable = !provider.isAvailable;
  await provider.save();
  res.json({ isAvailable: provider.isAvailable });
});

export default router;
