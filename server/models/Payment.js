import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  booking:        { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:         { type: Number, required: true, min: 0 },
  method:         { type: String, default: 'wallet', enum: ['wallet'] },
  status:         { type: String, enum: ['pending', 'completed', 'refunded'], default: 'pending' },
  idempotencyKey: { type: String, required: true, unique: true }, // prevents double charge
  transactionId:  { type: String, unique: true },
  balanceBefore:  { type: Number },
  balanceAfter:   { type: Number },
}, { timestamps: true });

export default mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
