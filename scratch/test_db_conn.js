const { run } = require('./_local.cjs');
const mongoose = require('mongoose');

run(async () => {
  if (!process.env.MONGODB_URI) {
    console.error('Set MONGODB_URI before testing database access.');
    process.exitCode = 1;
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await mongoose.connection.db.command({ ping: 1 });
  console.log('Database ping succeeded.');
});
