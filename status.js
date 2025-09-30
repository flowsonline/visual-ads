import { shotstackFetch, getBase } from '../../lib/shotstack';

export default async function handler(req, res) {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'id required' });
  const { host, env } = getBase();
  const url = `${host}/edit/${env}/render/${id}`;
  const r = await fetch(url, { headers: { 'x-api-key': process.env.SHOTSTACK_API_KEY || '' } });
  if (!r.ok) {
    const text = await r.text();
    return res.status(500).json({ error: `Shotstack status error ${r.status}: ${text}` });
  }
  const data = await r.json();
  // Try to extract a hosted URL if present (schema varies, so be defensive)
  const urlOut = data?.response?.url || data?.url || data?.data?.output?.url || null;
  const status = data?.response?.status || data?.status || 'unknown';
  res.status(200).json({ status, url: urlOut, raw: data });
}
