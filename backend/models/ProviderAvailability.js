import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema({
  provider_id: { type: String, required: true },
  date:        { type: String, required: true },
  slot:        { type: String, required: true },
}, { timestamps: true });

availabilitySchema.index({ provider_id: 1, date: 1 });

export default mongoose.models.ProviderAvailability || mongoose.model('ProviderAvailability', availabilitySchema);
