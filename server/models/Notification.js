import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type:    { type: String, enum: [
    'booking-requested', 'booking-accepted', 'booking-status', 'booking-completed',
    'booking-cancelled', 'payment-received', 'provider-verified', 'provider-rejected',
    'new-job', 'general'
  ], required: true },
  title:   { type: String, required: true },
  message: { type: String, required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  isRead:  { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
