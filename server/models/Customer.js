import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  customer_id:        { type: String, unique: true },
  full_name:          { type: String, required: true, trim: true },
  gender:             { type: String },
  email:              { type: String, trim: true },
  phone:              { type: String, trim: true },
  area:               { type: String, trim: true },
  city:               { type: String, default: 'Karachi' },
  signup_date:        { type: String },
  preferred_language: { type: String },
}, { timestamps: true });

export default mongoose.models.Customer || mongoose.model('Customer', customerSchema);
