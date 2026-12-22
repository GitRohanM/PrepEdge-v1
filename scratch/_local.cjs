// Run these helpers from the project root. Do not log provider errors or URIs.
const mongoose = require('mongoose');
require('dotenv').config({ path: '.env.local', quiet: true });

async function run(task) {
  try {
    await task();
  } catch {
    console.error('Check the service configuration and try again.');
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

function withDemoDatabase(task) {
  const uri = process.env.PREPEDGE_DEMO_URI || '';
  if (!/^mongodb:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/prepedge_demo$/.test(uri)
      || process.env.NODE_ENV === 'production') {
    console.error('Set PREPEDGE_DEMO_URI to a local prepedge_demo database outside production.');
    process.exitCode = 1;
    return;
  }
  return run(async () => {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, autoIndex: false, autoCreate: false });
    const models = await import('../lib/models.js');
    const apply = process.argv.includes('--apply');
    if (!apply) console.log('Preview only. No records will change.');
    await task(models, apply);
  });
}

function withGroq(task) {
  if (!process.env.GROQ_API_KEY) {
    console.error('Set GROQ_API_KEY to test the AI integration.');
    process.exitCode = 1;
    return;
  }
  return run(task);
}

module.exports = { run, withDemoDatabase, withGroq };
