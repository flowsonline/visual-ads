export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  // Basic webhook receiver – logs job updates
  if (req.method !== 'POST') return res.status(200).json({ ok: true });
  try {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = Buffer.concat(chunks).toString('utf8');
    console.log('Shotstack webhook:', body);
  } catch(e) {
    console.error('Webhook error', e);
  }
  res.status(200).json({ ok: true });
}
