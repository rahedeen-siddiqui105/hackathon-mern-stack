import { Router } from 'express';
import Review from '../models/Review.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const { booking_id, rating, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (booking_id) filter.booking_id = booking_id;
  if (rating) filter.rating = Number(rating);
  const reviews = await Review.find(filter).sort({ reviewed_at: -1 }).skip((page - 1) * limit).limit(Number(limit));
  const total = await Review.countDocuments(filter);
  res.json({ reviews, total, page: Number(page), pages: Math.ceil(total / limit) });
});

router.post('/', protect, async (req, res) => {
  const { booking_id, rating, comment } = req.body;
  const review = await Review.create({
    booking_id,
    customer: req.user._id,
    rating,
    comment,
    reviewed_at: new Date().toISOString(),
  });
  res.status(201).json(review);
});

export default router;
