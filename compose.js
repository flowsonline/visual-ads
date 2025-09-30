import OpenAI from 'openai';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { brandName, website, description, industry, goal, tone, platform, audience, palette } = req.body || {};
  if (!brandName || !description) return res.status(400).json({ error: 'brandName and description are required' });

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const system = `You are Orion, an AI social media assistant. You generate concise, catchy marketing copy.`;
  const prompt = [
    { role: 'system', content: system },
    { role: 'user', content: `Brand: ${brandName}
Website: ${website || 'n/a'}
Industry: ${industry || 'general'}
Goal: ${goal || 'awareness'}
Tone: ${tone || 'friendly'}
Platform: ${platform || 'Instagram Reel 9:16'}
Audience: ${audience || 'general'}
Palette: ${palette || 'brand'}
Description: ${description}

Return strict JSON with keys: headline (<=60 chars), caption (2 short lines), hashtags (list of 6-10, lowercase, no # symbols), script (a 60-80 word voiceover script).` }
  ];

  const completion = await client.responses.create({
    model: 'gpt-4o-mini',
    input: prompt,
    temperature: 0.7,
    max_output_tokens: 600,
    response_format: { type: 'json_object' }
  });

  let data;
  try {
    data = JSON.parse(completion.output_text);
  } catch (e) {
    // safe fallback
    data = { headline: 'Your Social Post', caption: 'Edit this caption.\nPowered by Orion.', hashtags: ['marketing','brand'], script: 'Edit this script.' };
  }
  res.status(200).json(data);
}
