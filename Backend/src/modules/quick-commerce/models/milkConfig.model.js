import mongoose from 'mongoose';

const milkConfigSchema = new mongoose.Schema(
  {
    defaultPricePerLitre: { type: Number, default: 60, min: 0 },
    taxPercent: { type: Number, default: 0, min: 0 },
    deliveryCharges: { type: Number, default: 0, min: 0 },
    minOrderQuantity: { type: Number, default: 0.5, min: 0.1 },
  },
  { collection: 'quick_milk_config', timestamps: true }
);

export const MilkConfig = mongoose.model('MilkConfig', milkConfigSchema);
