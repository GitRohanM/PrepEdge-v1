const { withDemoDatabase } = require('./_local.cjs');

withDemoDatabase(async ({ User }) => {
  const groups = await User.aggregate([
    { $group: {
      _id: { plan: '$plan', status: '$planStatus' },
      count: { $sum: 1 },
      expired: { $sum: { $cond: [
        { $and: [{ $ne: ['$planExpiresAt', null] }, { $lt: ['$planExpiresAt', new Date()] }] },
        1, 0
      ] } }
    } }
  ]);
  console.table(groups.map(({ _id, count, expired }) => ({ ..._id, count, expired })));
});
