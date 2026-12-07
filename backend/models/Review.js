import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  review_id:   { type: String, unique: true, sparse: true },
  booking_id:  { type: String },
  booking:     { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  customer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rating:      { type: Number, required: true, min: 1, max: 5 },
  comment:     { type: String, trim: true },
  reviewed_at: { type: String },
}, { timestamps: true });

export default mongoose.models.Review || mongoose.model('Review', reviewSchema);
