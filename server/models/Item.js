import mongoose from 'mongoose';

// Example model: rename / reshape this for your hackathon idea.
const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, default: '' },
    done: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Item || mongoose.model('Item', itemSchema);
