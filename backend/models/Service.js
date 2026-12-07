import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  service_id:    { type: String, unique: true, sparse: true },
  category:      { type: String, required: true },
  service_name:  { type: String, required: true, trim: true },
  min_price_pkr: { type: Number, default: 0 },
  max_price_pkr: { type: Number, default: 0 },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Service || mongoose.model('Service', serviceSchema);
