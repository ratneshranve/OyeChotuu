import { MilkPlan } from '../models/milkPlan.model.js';
import { MilkSubscription } from '../models/milkSubscription.model.js';
import { MilkConfig } from '../models/milkConfig.model.js';
import { FoodUser } from '../../../core/users/user.model.js';
import { generateDeliveriesForDate } from '../services/dudhwalaDelivery.service.js';

const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const ensureConfig = async () => {
  let config = await MilkConfig.findOne();
  if (!config) config = await MilkConfig.create({});
  return config;
};

const resolveUserId = (req) => req.user?.userId || req.user?._id || null;

export const getPublicMilkPlans = async (_req, res) => {
  const plans = await MilkPlan.find({ isActive: true }).sort({ createdAt: -1 }).lean();
  return res.json({ success: true, results: plans, result: { items: plans, total: plans.length } });
};

export const createSubscription = async (req, res) => {
  const userId = resolveUserId(req);
  if (!userId) return res.status(401).json({ success: false, message: 'Login required' });

  const body = req.body || {};
  const plan = await MilkPlan.findById(body.planId);
  if (!plan || !plan.isActive) {
    return res.status(400).json({ success: false, message: 'Valid active plan is required' });
  }

  const quantity = Number(body.quantity || 0);
  if (!plan.availableQuantityOptions.includes(quantity)) {
    return res.status(400).json({ success: false, message: 'Quantity not available for this plan' });
  }

  if (!plan.timeSlots.includes(String(body.timeSlot || ''))) {
    return res.status(400).json({ success: false, message: 'Invalid time slot' });
  }

  const config = await ensureConfig();
  if (quantity < Number(config.minOrderQuantity || 0.5)) {
    return res.status(400).json({ success: false, message: 'Quantity is below minimum order' });
  }

  // Prepaid model: amount must be paid upfront.
  const prepaidAmount = Number(body.prepaidAmount || 0);
  if (prepaidAmount <= 0) {
    return res.status(400).json({ success: false, message: 'prepaidAmount is required for prepaid subscription' });
  }

  const sub = await MilkSubscription.create({
    userId,
    planId: plan._id,
    quantity,
    repeatType: body.repeatType || 'daily',
    selectedDays: Array.isArray(body.selectedDays) ? body.selectedDays : [],
    startDate: startOfDay(body.startDate ? new Date(body.startDate) : new Date()),
    endDate: body.endDate ? startOfDay(new Date(body.endDate)) : null,
    timeSlot: String(body.timeSlot || '').trim(),
    skippedDates: Array.isArray(body.skippedDates) ? body.skippedDates : [],
    status: 'active',
    isPrepaid: true,
    paymentStatus: 'paid',
    prepaidAmount,
    remainingAmount: prepaidAmount,
    planSnapshot: {
      name: plan.name,
      type: plan.type,
      pricePerLitre: Number(plan.pricePerLitre || 0),
    },
  });

  await generateDeliveriesForDate(new Date());

  return res.status(201).json({ success: true, result: sub });
};

export const getMySubscriptions = async (req, res) => {
  const userId = resolveUserId(req);
  if (!userId) return res.status(401).json({ success: false, message: 'Login required' });

  const items = await MilkSubscription.find({ userId })
    .populate('planId')
    .sort({ createdAt: -1 })
    .lean();

  return res.json({ success: true, results: items, result: { items, total: items.length } });
};

export const getSubscriberProfile = async (req, res) => {
  const userId = resolveUserId(req);
  if (!userId) return res.status(401).json({ success: false, message: 'Login required' });

  const user = await FoodUser.findById(userId).select('name phone email addresses').lean();
  return res.json({ success: true, result: user || null });
};
