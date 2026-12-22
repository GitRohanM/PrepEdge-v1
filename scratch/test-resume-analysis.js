const { withGroq } = require('./_local.cjs');
const { registerHooks } = require('node:module');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

// Resolve the app's Next.js imports when running the service directly in Node.js.
function loadService() {
  const aliases = new Map([
    ['@/lib/models', '../lib/models.js'],
    ['@/lib/logger', '../lib/logger.js']
  ]);
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (!aliases.has(specifier)) return next(specifier, context);
      return { shortCircuit: true, url: pathToFileURL(path.resolve(__dirname, aliases.get(specifier))).href };
    }
  });
  try {
    return require('../services/langchain.js');
  } finally {
    hooks.deregister();
  }
}

withGroq(async () => {
  process.env.NODE_ENV = 'test';
  const { analyzeResume } = loadService();
  const resume = [
    'Demo Candidate, Full Stack Developer',
    'Built a collaborative editor with React, Node.js and WebSockets.',
    'Added rate limits with Redis and reduced API errors by 32% in a load test.',
    'Optimised MongoDB queries and packaged the application with Docker.',
    'Skills include TypeScript, React, Node.js, SQL, MongoDB and Git.'
  ].join('\n');
  const start = Date.now();
  const result = await analyzeResume(resume, 'Full Stack Developer',
    ['React', 'Node.js', 'MongoDB', 'Redis', 'Docker', 'Go', 'Git']);
  console.log('Analysis time (ms):', Date.now() - start);
  console.log('Fallback used:', Boolean(result._fallback));
  console.log('Overall score:', result.scores?.overall);
  console.log('Matched skills:', result.matchedSkills?.length);
  if (result._fallback) process.exitCode = 1;
});
