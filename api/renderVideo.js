import { loadTemplate, fillPlaceholders } from '../../lib/templates';
import { shotstackFetch } from '../../lib/shotstack';

const map = {
  'square': 'square',
  'reel': 'reel',
  'story': 'story',
  'wide': 'wide'
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { format = 'reel', headline, imageUrl, audioUrl = '', paletteColor = '#8A5BFF' } = req.body || {};
  if (!headline || !imageUrl) return res.status(400).json({ error: 'headline and imageUrl required' });

  const name = map[format] || 'reel';
  const base = loadTemplate(name);
  const editJson = fillPlaceholders(base, { headline, logoUrl: imageUrl, imageUrl, paletteColor });

  // If there is an audioUrl, attach it as a track if the template exposes {{audioUrl}}
  const withAudio = fillPlaceholders(editJson, { audioUrl });

  const data = await shotstackFetch('/edit/{env}/render', withAudio);
  res.status(200).json(data);
}
