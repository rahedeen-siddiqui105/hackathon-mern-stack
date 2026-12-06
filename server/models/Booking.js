import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema({
  status:    { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note:      { type: String },
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  trackingNumber: { type: String, required: true, unique: true }, // SH-2026-0001
  customer:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  provider:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  providerProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider' },
  service:    { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  status:     { type: String, enum: [
    'requested', 'accepted', 'on-the-way', 'in-progress', 'completed', 'cancelled'
  ], default: 'requested' },
  statusHistory: [statusHistorySchema],
  scheduledDate: { type: Date, required: true },
  scheduledTime: { type: String }, // e.g. "10:00-12:00"
  address:    { type: String, required: true },
  area:       { type: String, required: true },
  city:       { type: String, default: 'Karachi' },
  notes:      { type: String, trim: true },
  amount:     { type: Number, required: true, min: 0 },
  isPaid:     { type: Boolean, default: false },
  paymentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  cancelledBy: { type: String, enum: ['customer', 'provider', 'admin'] },
  cancelReason: { type: String },
}, { timestamps: true });

// Auto-add initial status to history
bookingSchema.pre('save', function(next) {
  if (this.isNew) {
    this.statusHistory.push({ status: 'requested', timestamp: new Date() });
  }
  next();
});

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
