import mongoose from 'mongoose';
import { MilkPlan } from '../models/milkPlan.model.js';
import { MilkSubscription } from '../models/milkSubscription.model.js';
import { MilkDelivery } from '../models/milkDelivery.model.js';
import { MilkConfig } from '../models/milkConfig.model.js';
import { FoodUser } from '../../../core/users/user.model.js';
import { generateDeliveriesForDate } from '../services/dudhwalaDelivery.service.js';

const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const parseDate = (value, fallback = new Date()) => {
  const d = value ? new Date(value) : new Date(fallback);
  return Number.isNaN(d.getTime()) ? new Date(fallback) : d;
};

const ensureConfig = async () => {
  let config = await MilkConfig.findOne();
  if (!config) config = await MilkConfig.create({});
  return config;
};

export const createMilkPlan = async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name) return res.status(400).json({ success: false, message: 'name is required' });

    const plan = await MilkPlan.create({
      name: String(body.name).trim(),
      type: String(body.type || 'cow').toLowerCase(),
      pricePerLitre: Number(body.pricePerLitre || 0),
      availableQuantityOptions: Array.isArray(body.availableQuantityOptions) ? body.availableQuantityOptions : [0.5, 1, 2],
      timeSlots: Array.isArray(body.timeSlots) ? body.timeSlots : ['5-7 AM'],
      isActive: body.isActive !== false,
      description: String(body.description || '').trim(),
    });

    return res.status(201).json({ success: true, result: plan });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const listMilkPlans = async (req, res) => {
  const includeInactive = String(req.query.includeInactive || 'true') === 'true';
  const query = includeInactive ? {} : { isActive: true };
  const plans = await MilkPlan.find(query).sort({ createdAt: -1 }).lean();
  return res.json({ success: true, results: plans, result: { items: plans, total: plans.length } });
};

export const updateMilkPlan = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid id' });

  const updates = { ...req.body };
  delete updates._id;
  const plan = await MilkPlan.findByIdAndUpdate(id, updates, { new: true });
  if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
  return res.json({ success: true, result: plan });
};

export const updateMilkPlanStatus = async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body || {};
  const plan = await MilkPlan.findByIdAndUpdate(id, { isActive: isActive === true }, { new: true });
  if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
  return res.json({ success: true, result: plan });
};

export const listSubscriptions = async (req, res) => {
  const { status, fromDate, toDate, milkType, page = 1, limit = 20 } = req.query || {};
  const query = {};
  if (status && status !== 'all') query.status = String(status);
  if (fromDate || toDate) {
    query.startDate = {};
    if (fromDate) query.startDate.$gte = startOfDay(parseDate(fromDate));
    if (toDate) query.startDate.$lte = endOfDay(parseDate(toDate));
  }

  const currentPage = Math.max(1, Number(page) || 1);
  const perPage = Math.max(1, Math.min(100, Number(limit) || 20));

  const [items, total] = await Promise.all([
    MilkSubscription.find(query)
      .populate('planId')
      .populate('userId', 'name phone addresses')
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage)
      .lean(),
    MilkSubscription.countDocuments(query),
  ]);

  const filtered = milkType
    ? items.filter((item) => String(item?.planId?.type || '').toLowerCase() === String(milkType).toLowerCase())
    : items;

  const mapped = filtered.map((item) => ({
    _id: item._id,
    user: item.userId || null,
    plan: item.planId || item.planSnapshot || null,
    quantity: item.quantity,
    repeatType: item.repeatType,
    selectedDays: item.selectedDays || [],
    startDate: item.startDate,
    endDate: item.endDate,
    timeSlot: item.timeSlot,
    skippedDates: item.skippedDates || [],
    status: item.status,
    nextDeliveryDate: item.nextDeliveryDate,
    paymentStatus: item.paymentStatus,
    prepaidAmount: item.prepaidAmount,
    remainingAmount: item.remainingAmount,
    createdAt: item.createdAt,
  }));

  return res.json({
    success: true,
    result: {
      items: mapped,
      total: milkType ? mapped.length : total,
      page: currentPage,
      limit: perPage,
    },
    results: mapped,
  });
};

export const getSubscriptionById = async (req, res) => {
  const item = await MilkSubscription.findById(req.params.id)
    .populate('planId')
    .populate('userId', 'name phone email addresses')
    .lean();

  if (!item) return res.status(404).json({ success: false, message: 'Subscription not found' });

  return res.json({
    success: true,
    result: {
      ...item,
      user: item.userId,
      plan: item.planId || item.planSnapshot,
    },
  });
};

export const listDeliveries = async (req, res) => {
  const target = startOfDay(parseDate(req.query.date || new Date()));
  const rows = await MilkDelivery.find({
    date: { $gte: target, $lte: endOfDay(target) },
  })
    .populate({ path: 'subscriptionId', populate: [{ path: 'planId' }] })
    .populate('userId', 'name phone addresses')
    .sort({ createdAt: -1 })
    .lean();

  const mapped = rows.map((row) => ({
    _id: row._id,
    date: row.date,
    quantity: row.quantity,
    status: row.status,
    user: row.userId,
    address: row.userId?.addresses?.find((a) => a.isDefault) || row.userId?.addresses?.[0] || null,
    subscription: row.subscriptionId,
  }));

  return res.json({ success: true, result: { date: target, items: mapped, total: mapped.length }, results: mapped });
};

export const updateDeliveryStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  if (!['pending', 'delivered', 'skipped'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  const delivery = await MilkDelivery.findById(id).populate('subscriptionId');
  if (!delivery) return res.status(404).json({ success: false, message: 'Delivery not found' });

  delivery.status = status;
  await delivery.save();

  if (status === 'delivered' && delivery.subscriptionId) {
    const sub = await MilkSubscription.findById(delivery.subscriptionId._id);
    if (sub) {
      const perLitre = Number(sub.planSnapshot?.pricePerLitre || 0);
      const amount = Number(delivery.quantity || 0) * perLitre;
      sub.remainingAmount = Math.max(0, Number(sub.remainingAmount || 0) - amount);
      if (sub.remainingAmount <= 0 && sub.status === 'active') {
        sub.status = 'paused';
      }
      await sub.save();
    }
  }

  return res.json({ success: true, result: delivery });
};

export const bulkUpdateDeliveryStatus = async (req, res) => {
  const { ids = [], status } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ success: false, message: 'ids are required' });
  }
  if (!['pending', 'delivered', 'skipped'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  const result = await MilkDelivery.updateMany({ _id: { $in: ids } }, { $set: { status } });
  return res.json({ success: true, result: { modifiedCount: result.modifiedCount } });
};

export const getDudhwalaDashboard = async (_req, res) => {
  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());

  const [
    totalSubscribers,
    activeSubscriptions,
    todayDeliveries,
    totalMilkRequiredAgg,
    revenueDailyAgg,
    revenueMonthlyAgg,
  ] = await Promise.all([
    MilkSubscription.countDocuments(),
    MilkSubscription.countDocuments({ status: 'active' }),
    MilkDelivery.countDocuments({ date: { $gte: todayStart, $lte: todayEnd } }),
    MilkDelivery.aggregate([
      { $match: { date: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, qty: { $sum: '$quantity' } } },
    ]),
    MilkSubscription.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, amt: { $sum: '$prepaidAmount' } } },
    ]),
    MilkSubscription.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          createdAt: {
            $gte: new Date(todayStart.getFullYear(), todayStart.getMonth(), 1),
            $lte: todayEnd,
          },
        },
      },
      { $group: { _id: null, amt: { $sum: '$prepaidAmount' } } },
    ]),
  ]);

  return res.json({
    success: true,
    result: {
      totalSubscribers,
      activeSubscriptions,
      todayDeliveries,
      totalMilkRequiredToday: Number(totalMilkRequiredAgg?.[0]?.qty || 0),
      revenueDaily: Number(revenueDailyAgg?.[0]?.amt || 0),
      revenueMonthly: Number(revenueMonthlyAgg?.[0]?.amt || 0),
    },
  });
};

export const listSubscriberUsers = async (_req, res) => {
  const rows = await MilkSubscription.aggregate([
    {
      $group: {
        _id: '$userId',
        activePlansCount: {
          $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] },
        },
        totalSpent: { $sum: '$prepaidAmount' },
      },
    },
    {
      $lookup: {
        from: 'food_users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    { $sort: { totalSpent: -1 } },
  ]);

  const items = rows.map((r) => ({
    _id: r._id,
    name: r.user?.name || 'User',
    phone: r.user?.phone || '',
    activePlansCount: Number(r.activePlansCount || 0),
    totalSpent: Number(r.totalSpent || 0),
  }));

  return res.json({ success: true, result: { items, total: items.length }, results: items });
};

export const getMilkConfig = async (_req, res) => {
  const config = await ensureConfig();
  return res.json({ success: true, result: config });
};

export const updateMilkConfig = async (req, res) => {
  const config = await ensureConfig();
  const body = req.body || {};

  if (body.defaultPricePerLitre !== undefined) config.defaultPricePerLitre = Number(body.defaultPricePerLitre || 0);
  if (body.taxPercent !== undefined) config.taxPercent = Number(body.taxPercent || 0);
  if (body.deliveryCharges !== undefined) config.deliveryCharges = Number(body.deliveryCharges || 0);
  if (body.minOrderQuantity !== undefined) config.minOrderQuantity = Number(body.minOrderQuantity || 0.5);

  await config.save();
  return res.json({ success: true, result: config });
};

export const runDudhwalaDailyJobNow = async (_req, res) => {
  const result = await generateDeliveriesForDate(new Date());
  return res.json({ success: true, result });
};
