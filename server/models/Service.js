import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  nameUrdu:    { type: String, trim: true },
  category:    { type: String, required: true },
  description: { type: String, trim: true },
  basePrice:   { type: Number, required: true, min: 0 },
  unit:        { type: String, default: 'per visit' }, // per hour, per visit, fixed
  icon:        { type: String },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Service || mongoose.model('Service', serviceSchema);
