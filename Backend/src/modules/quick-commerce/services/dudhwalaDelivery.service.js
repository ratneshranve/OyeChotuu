import { MilkSubscription } from '../models/milkSubscription.model.js';
import { MilkDelivery } from '../models/milkDelivery.model.js';
import { logger } from '../../../utils/logger.js';

const DAY_MS = 24 * 60 * 60 * 1000;
let schedulerTimeout = null;
let schedulerInterval = null;

const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const toDateKey = (date = new Date()) => {
  const d = startOfDay(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Monday=1 ... Sunday=7
const dayNo = (date = new Date()) => {
  const d = new Date(date).getDay();
  return d === 0 ? 7 : d;
};

const shouldDeliverForDate = (subscription, date) => {
  const today = startOfDay(date);
  const start = startOfDay(subscription.startDate);
  const end = subscription.endDate ? startOfDay(subscription.endDate) : null;

  if (subscription.status !== 'active') return false;
  if (subscription.paymentStatus !== 'paid') return false;
  if (today < start) return false;
  if (end && today > end) return false;

  const skipped = (subscription.skippedDates || []).some((d) => toDateKey(d) === toDateKey(today));
  if (skipped) return false;

  if (subscription.repeatType === 'custom') {
    return Array.isArray(subscription.selectedDays) && subscription.selectedDays.includes(dayNo(today));
  }

  if (subscription.repeatType === 'alternate') {
    const diffDays = Math.floor((today.getTime() - start.getTime()) / DAY_MS);
    return diffDays % 2 === 0;
  }

  return true;
};

const findNextDeliveryDate = (subscription, fromDate = new Date()) => {
  const probe = startOfDay(fromDate);
  for (let i = 0; i < 60; i += 1) {
    const d = new Date(probe.getTime() + i * DAY_MS);
    if (shouldDeliverForDate(subscription, d)) return d;
  }
  return null;
};

export const generateDeliveriesForDate = async (date = new Date()) => {
  const target = startOfDay(date);
  const subs = await MilkSubscription.find({
    status: 'active',
    paymentStatus: 'paid',
    startDate: { $lte: target },
    $or: [{ endDate: null }, { endDate: { $gte: target } }],
  }).lean();

  let created = 0;
  for (const sub of subs) {
    if (!shouldDeliverForDate(sub, target)) {
      const next = findNextDeliveryDate(sub, new Date(target.getTime() + DAY_MS));
      await MilkSubscription.updateOne({ _id: sub._id }, { $set: { nextDeliveryDate: next } });
      continue;
    }

    const result = await MilkDelivery.updateOne(
      { subscriptionId: sub._id, date: target },
      {
        $setOnInsert: {
          subscriptionId: sub._id,
          userId: sub.userId,
          date: target,
          quantity: Number(sub.quantity || 0),
          status: 'pending',
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) created += 1;

    const next = findNextDeliveryDate(sub, new Date(target.getTime() + DAY_MS));
    await MilkSubscription.updateOne({ _id: sub._id }, { $set: { nextDeliveryDate: next } });
  }

  return { date: target, totalSubscriptions: subs.length, deliveriesCreated: created };
};

const runDailyJob = async () => {
  try {
    const result = await generateDeliveriesForDate(new Date());
    logger.info(`[Dudhwala] Delivery generation complete: ${JSON.stringify({ created: result.deliveriesCreated, subs: result.totalSubscriptions })}`);
  } catch (err) {
    logger.error(`[Dudhwala] Delivery generation failed: ${err.message}`);
  }
};

export const startDudhwalaScheduler = () => {
  // Immediate sync at startup (safe due to idempotent upsert)
  runDailyJob();

  const now = new Date();
  const nextMidnight = new Date(now);
  nextMidnight.setHours(24, 0, 0, 0);
  const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());

  schedulerTimeout = setTimeout(() => {
    runDailyJob();
    schedulerInterval = setInterval(runDailyJob, DAY_MS);
  }, msUntilMidnight);
};

export const stopDudhwalaScheduler = () => {
  if (schedulerTimeout) clearTimeout(schedulerTimeout);
  if (schedulerInterval) clearInterval(schedulerInterval);
  schedulerTimeout = null;
  schedulerInterval = null;
};
