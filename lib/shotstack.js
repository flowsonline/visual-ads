export function getBase() {
  const host = process.env.SHOTSTACK_HOST || 'https://api.shotstack.io';
  const env = process.env.SHOTSTACK_ENV || 'v1'; // v1 | stage
  return { host, env };
}
export async function shotstackFetch(path, payload) {
  const { host, env } = getBase();
  const url = `${host}${path.replace('{env}', env)}`;
  const res = await fetch(url, {
    method: payload ? 'POST' : 'GET',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.SHOTSTACK_API_KEY || ''
    },
    body: payload ? JSON.stringify(payload) : undefined
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Shotstack ${url} ${res.status}: ${text}`);
  }
  return res.json();
}
