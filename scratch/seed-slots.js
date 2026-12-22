const { withDemoDatabase } = require('./_local.cjs');

withDemoDatabase(async ({ User, TimeSlot }, apply) => {
  const interviewers = await User.find({ accountType: 'interviewer', email: /@example\.test$/i }).distinct('_id');
  const times = [['10:00', '11:00'], ['14:00', '15:00'], ['17:00', '18:00']];
  const today = new Date();
  let count = 0;
  for (const interviewer of interviewers) {
    for (let day = 0; day < 4; day++) {
      const date = new Date(today.getTime() + day * 86400000).toISOString().slice(0, 10);
      for (const [startTime, endTime] of times) {
        const slot = { interviewer, date, startTime };
        if (await TimeSlot.exists(slot)) continue;
        count++;
        if (apply) await TimeSlot.updateOne(slot, { $setOnInsert: { endTime, isBooked: false } }, { upsert: true });
      }
    }
  }
  console.log(apply ? 'Slots added:' : 'Slots to add:', count);
});
