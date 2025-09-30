import { loadTemplate, fillPlaceholders } from '../../lib/templates';
import { shotstackFetch } from '../../lib/shotstack';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { template = 'static', headline, caption, logoUrl, paletteColor = '#8A5BFF', imageUrl } = req.body || {};

  if (!headline) return res.status(400).json({ error: 'headline required' });

  const base = loadTemplate(template); // e.g., static.json
  const editJson = fillPlaceholders(base, {
    headline, caption: caption || '', logoUrl: logoUrl || 'https://assets.shotstack.io/brand/shotstack-logo.png',
    paletteColor, imageUrl: imageUrl || ''
  });

  const payload = { ...editJson };
  // POST to Shotstack Edit API
  const data = await shotstackFetch('/edit/{env}/render', payload);
  res.status(200).json(data);
}
