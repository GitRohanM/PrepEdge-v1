const { withDemoDatabase } = require('./_local.cjs');

withDemoDatabase(async ({ User }, apply) => {
  const students = await User.find({ accountType: 'student', email: /@example\.test$/i })
    .select('_id skills targetCompanies bio').lean();
  console.log('Demo students:', students.length);
  console.log('Profiles missing skills:', students.filter(s => !s.skills?.trim()).length);
  if (!apply) return;
  for (const student of students) {
    await User.updateOne({ _id: student._id }, { $set: {
      skills: student.skills?.trim() || 'React, Next.js, Node.js, TypeScript, Python, MongoDB, SQL',
      targetCompanies: student.targetCompanies || 'Technology companies',
      bio: student.bio || 'Demo candidate practising full-stack interviews.',
      plan: 'elite', planStatus: 'active', isVerified: true
    } });
  }
});
