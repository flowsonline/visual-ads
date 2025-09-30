import OpenAI from 'openai';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { script, voice } = req.body || {};
  if (!script) return res.status(400).json({ error: 'script is required' });
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const tts = await client.audio.speech.create({
    model: 'gpt-4o-mini-tts',
    voice: voice || 'alloy',
    input: script,
    format: 'mp3'
  });

  const arrayBuffer = await tts.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  res.status(200).json({ audioUrl: `data:audio/mpeg;base64,${base64}` });
}
