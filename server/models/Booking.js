import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema({
  status:    { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  note:      { type: String },
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  booking_id:     { type: String, unique: true, sparse: true },
  trackingNumber: { type: String, unique: true, sparse: true },
  customer_id:    { type: String },
  provider_id:    { type: String },
  service_id:     { type: String },
  customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  provider:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  service:        { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  status:         { type: String, default: 'Pending' },
  statusHistory:  [statusHistorySchema],
  booked_at:      { type: String },
  scheduled_for:  { type: String },
  scheduledDate:  { type: Date },
  scheduledTime:  { type: String },
  area:           { type: String },
  address:        { type: String },
  city:           { type: String, default: 'Karachi' },
  notes:          { type: String, trim: true },
  quoted_price_pkr: { type: Number, default: 0 },
  amount:         { type: Number, min: 0 },
  channel:        { type: String },
  isPaid:         { type: Boolean, default: false },
  paymentId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
  cancelledBy:    { type: String, enum: ['customer', 'provider', 'admin', null] },
  cancelReason:   { type: String },
}, { timestamps: true });

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
