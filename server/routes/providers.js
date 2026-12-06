import { Router } from 'express';
import multer from 'multer';
import Provider from '../models/Provider.js';
import ProviderAvailability from '../models/ProviderAvailability.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    cb(null, allowed.includes(file.mimetype));
  },
});

router.post('/apply', protect, upload.array('documents', 5), async (req, res) => {
  const existing = await Provider.findOne({ user: req.user._id });
  if (existing) return res.status(400).json({ error: 'You already have a provider application' });

  const { cnic, category, experience, bio, serviceArea } = req.body;
  const documentUrls = (req.files || []).map((f, i) => `/uploads/doc-${req.user._id}-${i}-${Date.now()}.${f.mimetype.split('/')[1]}`);

  await User.findByIdAndUpdate(req.user._id, { role: 'provider' });

  const provider = await Provider.create({
    user: req.user._id,
    provider_name: req.user.name,
    cnic,
    category,
    years_experience: Number(experience) || 0,
    bio,
    documents: documentUrls,
    areas_served: serviceArea ? (Array.isArray(serviceArea) ? serviceArea : serviceArea.split(',').map(s => s.trim())) : [],
  });

  res.status(201).json(provider);
});

router.get('/', async (req, res) => {
  const { category, area, status } = req.query;
  const filter = {};

  if (status === 'all') {
    // admin view - show all
  } else if (status) {
    filter.status = status;
  } else {
    filter.verified = true;
  }

  if (category) filter.category = category;
  if (area) filter.areas_served = area;

  const providers = await Provider.find(filter).sort({ rating_avg: -1 });
  res.json(providers);
});

router.get('/:id', async (req, res) => {
  const provider = await Provider.findById(req.params.id).catch(() => null)
    || await Provider.findOne({ provider_id: req.params.id });
  if (!provider) return res.status(404).json({ error: 'Provider not found' });
  res.json(provider);
});

router.get('/:id/availability', async (req, res) => {
  const pid = req.params.id;
  const provider = await Provider.findById(pid).catch(() => null)
    || await Provider.findOne({ provider_id: pid });
  if (!provider) return res.status(404).json({ error: 'Provider not found' });
  const slots = await ProviderAvailability.find({ provider_id: provider.provider_id || pid }).sort({ date: 1, slot: 1 });
  res.json(slots);
});

router.patch('/:id/verify', protect, authorize('admin'), async (req, res) => {
  const { action, rejectionReason } = req.body;
  const provider = await Provider.findById(req.params.id).catch(() => null)
    || await Provider.findOne({ provider_id: req.params.id });
  if (!provider) return res.status(404).json({ error: 'Provider not found' });

  if (action === 'verify') {
    provider.status = 'verified';
    provider.verified = true;
    provider.verifiedAt = new Date();
    provider.verifiedBy = req.user._id;
  } else if (action === 'reject') {
    provider.status = 'rejected';
    provider.verified = false;
    provider.rejectionReason = rejectionReason || 'Application rejected';
  } else {
    return res.status(400).json({ error: 'action must be verify or reject' });
  }

  await provider.save();

  const io = req.app.get('io');
  if (io && provider.user) io.to(`user:${provider.user}`).emit('provider-status', { status: provider.status });

  res.json(provider);
});

router.patch('/availability', protect, authorize('provider'), async (req, res) => {
  const provider = await Provider.findOne({ user: req.user._id });
  if (!provider) return res.status(404).json({ error: 'Provider profile not found' });
  provider.isAvailable = !provider.isAvailable;
  await provider.save();
  res.json({ isAvailable: provider.isAvailable });
});

export default router;
