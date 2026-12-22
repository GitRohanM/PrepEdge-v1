const { withDemoDatabase } = require('./_local.cjs');

// Simulate a plan change for local fixtures without creating payment details.
withDemoDatabase(async ({ User, Subscription, Notification }, apply) => {
  const users = await User.find({ email: /@example\.test$/i }).distinct('_id');
  const pending = await Subscription.find({ user: { $in: users }, status: 'pending' })
    .select('user plan billingCycle').lean();
  console.log('Pending demo subscriptions:', pending.length);
  if (!apply) return;

  for (const sub of pending) {
    const now = new Date();
    const days = sub.billingCycle === 'annual' ? 365 : 30;
    const expiry = new Date(now.getTime() + days * 86400000);
    const change = await Subscription.updateOne({ _id: sub._id, status: 'pending' },
      { $set: { status: 'active', startedAt: now, expiresAt: expiry } });
    if (!change.modifiedCount) continue;
    await User.updateOne({ _id: sub.user }, { $set: {
      plan: sub.plan, planStatus: 'active', planBillingCycle: sub.billingCycle,
      planStartedAt: now, planExpiresAt: expiry
    } });
    await Notification.create({
      user: sub.user, type: 'system', title: 'Demo subscription activated',
      message: 'Your local demo plan is active until ' + expiry.toDateString() + '.',
      data: { subscriptionId: String(sub._id), plan: sub.plan }, actionUrl: '/dashboard/billing'
    });
  }
});
