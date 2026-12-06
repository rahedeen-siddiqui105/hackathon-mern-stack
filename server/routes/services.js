import { Router } from 'express';
import Service from '../models/Service.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// GET /api/services - Public list
router.get('/', async (req, res) => {
  const { category } = req.query;
  const filter = { isActive: true };
  if (category) filter.category = category;
  const services = await Service.find(filter).sort({ category: 1, name: 1 });
  res.json(services);
});

// POST /api/services - Admin creates service
router.post('/', protect, authorize('admin'), async (req, res) => {
  const service = await Service.create(req.body);
  res.status(201).json(service);
});

// PATCH /api/services/:id - Admin updates service
router.patch('/:id', protect, authorize('admin'), async (req, res) => {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!service) return res.status(404).json({ error: 'Service not found' });
  res.json(service);
});

export default router;
