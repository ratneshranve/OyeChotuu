import mongoose from 'mongoose';

const milkDeliverySchema = new mongoose.Schema(
  {
    subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'MilkSubscription', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodUser', required: true, index: true },
    date: { type: Date, required: true, index: true },
    quantity: { type: Number, required: true, min: 0.1 },
    status: { type: String, enum: ['pending', 'delivered', 'skipped'], default: 'pending', index: true },
  },
  { collection: 'quick_milk_deliveries', timestamps: true }
);

milkDeliverySchema.index({ subscriptionId: 1, date: 1 }, { unique: true });

export const MilkDelivery = mongoose.model('MilkDelivery', milkDeliverySchema);
