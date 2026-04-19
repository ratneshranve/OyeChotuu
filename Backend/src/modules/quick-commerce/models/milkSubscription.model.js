import mongoose from 'mongoose';

const milkSubscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodUser', required: true, index: true },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'MilkPlan', required: true, index: true },
    quantity: { type: Number, required: true, min: 0.1 },
    repeatType: { type: String, enum: ['daily', 'alternate', 'custom'], default: 'daily', index: true },
    selectedDays: {
      type: [Number],
      default: [],
      validate: {
        validator: (v) => Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 1 && n <= 7),
        message: 'selectedDays must be day numbers from 1..7',
      },
    },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, default: null, index: true },
    timeSlot: { type: String, required: true, trim: true },
    skippedDates: { type: [Date], default: [] },
    status: { type: String, enum: ['active', 'paused', 'cancelled'], default: 'active', index: true },
    nextDeliveryDate: { type: Date, default: null, index: true },

    // Prepaid-specific fields
    isPrepaid: { type: Boolean, default: true },
    paymentStatus: { type: String, enum: ['paid', 'pending', 'failed'], default: 'paid', index: true },
    prepaidAmount: { type: Number, default: 0, min: 0 },
    remainingAmount: { type: Number, default: 0, min: 0 },

    // Snapshot so price changes don't retroactively affect active subscriptions.
    planSnapshot: {
      name: { type: String, default: '' },
      type: { type: String, default: 'cow' },
      pricePerLitre: { type: Number, default: 0 },
    },
  },
  { collection: 'quick_milk_subscriptions', timestamps: true }
);

milkSubscriptionSchema.index({ userId: 1, status: 1 });

export const MilkSubscription = mongoose.model('MilkSubscription', milkSubscriptionSchema);
