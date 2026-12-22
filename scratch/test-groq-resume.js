const { withGroq } = require('./_local.cjs');
const { ChatGroq } = require('@langchain/groq');

withGroq(async () => {
  const model = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: 'llama-3.3-70b-versatile',
    temperature: 0.3
  });
  const result = await model.invoke('Respond with one word, success.');
  if (!result.content) throw new Error('No content');
  console.log('Groq returned a response.');
});
