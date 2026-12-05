import { Router } from 'express';
import mongoose from 'mongoose';
import Item from '../models/Item.js';

const router = Router();

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ error: 'Invalid id' });

// GET /api/items
router.get('/', async (req, res) => {
  const items = await Item.find().sort({ createdAt: -1 });
  res.json(items);
});

// GET /api/items/:id
router.get('/:id', validId, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// POST /api/items
router.post('/', async (req, res) => {
  const { title, description, done } = req.body;
  const item = await Item.create({ title, description, done });
  res.status(201).json(item);
});

// PATCH /api/items/:id
router.patch('/:id', validId, async (req, res) => {
  const { title, description, done } = req.body;
  const item = await Item.findByIdAndUpdate(
    req.params.id,
    { title, description, done },
    { new: true, runValidators: true, omitUndefined: true }
  );
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

// DELETE /api/items/:id
router.delete('/:id', validId, async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.status(204).end();
});

export default router;
