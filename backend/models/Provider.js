import mongoose from 'mongoose';

const providerSchema = new mongoose.Schema({
  provider_id:      { type: String, unique: true, sparse: true },
  provider_name:    { type: String, required: true, trim: true },
  service_id:       { type: String },
  category:         { type: String },
  areas_served:     [{ type: String }],
  rating_avg:       { type: Number, default: 0, min: 0, max: 5 },
  years_experience: { type: Number, default: 0 },
  verified:         { type: Boolean, default: false },
  joined_date:      { type: String },
  user:             { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cnic:             { type: String, trim: true },
  bio:              { type: String, trim: true, maxlength: 500 },
  documents:        [{ type: String }],
  status:           { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  verifiedAt:       { type: Date },
  verifiedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason:  { type: String },
  isAvailable:      { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Provider || mongoose.model('Provider', providerSchema);
