import mongoose from 'mongoose';

const milkPlanSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['cow', 'buffalo', 'mix', 'other'], default: 'cow', index: true },
    pricePerLitre: { type: Number, required: true, min: 0 },
    availableQuantityOptions: {
      type: [Number],
      default: [0.5, 1],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0 && v.every((n) => Number.isFinite(Number(n)) && Number(n) > 0),
        message: 'availableQuantityOptions must contain positive numbers',
      },
    },
    timeSlots: {
      type: [String],
      default: ['5-7 AM'],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'timeSlots must have at least one slot',
      },
    },
    isActive: { type: Boolean, default: true, index: true },
    description: { type: String, default: '', trim: true },
  },
  { collection: 'quick_milk_plans', timestamps: true }
);

export const MilkPlan = mongoose.model('MilkPlan', milkPlanSchema);
