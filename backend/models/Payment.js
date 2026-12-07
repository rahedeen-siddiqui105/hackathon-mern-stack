import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  payment_id:     { type: String, unique: true, sparse: true },
  booking_id:     { type: String },
  booking:        { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  method:         { type: String, default: 'Sahulat Wallet' },
  amount_pkr:     { type: Number, default: 0 },
  amount:         { type: Number, min: 0 },
  paid_at:        { type: String },
  is_flagged_fraud: { type: Boolean, default: false },
  status:         { type: String, enum: ['pending', 'completed', 'refunded'], default: 'completed' },
  idempotencyKey: { type: String, unique: true, sparse: true },
  transactionId:  { type: String, unique: true, sparse: true },
  balanceBefore:  { type: Number },
  balanceAfter:   { type: Number },
}, { timestamps: true });

export default mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
