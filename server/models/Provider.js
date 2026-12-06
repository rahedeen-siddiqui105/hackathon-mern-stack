import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  cnic:        { type: String, required: true, trim: true },
  category:    { type: String, required: true, enum: [
    'electrician', 'plumber', 'carpenter', 'painter', 'cleaner',
    'mechanic', 'tutor', 'doctor', 'nurse', 'physiotherapist',
    'beautician', 'tailor', 'ac-technician', 'pest-control', 'other'
  ]},
  experience:  { type: Number, default: 0 }, // years
  bio:         { type: String, trim: true, maxlength: 500 },
  documents:   [{ type: String }], // URLs to uploaded docs
  status:      { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  verifiedAt:  { type: Date },
  verifiedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String },
  rating:      { type: Number, default: 0, min: 0, max: 5 },
  totalReviews: { type: Number, default: 0 },
  serviceArea: [{ type: String }], // areas they serve
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Provider || mongoose.model('Provider', providerSchema);
