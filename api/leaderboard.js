// Vercel Serverless Function: Global Leaderboard API for 4Wheel Rush 3D
// Supports Vercel KV / Upstash Redis via env vars (KV_REST_API_URL & KV_REST_API_TOKEN),
// and falls back to an in-memory store when no KV database is attached yet.

const memoryStore = globalThis.__FOURWHEEL_LB__ || (globalThis.__FOURWHEEL_LB__ = {});

function sanitizeText(str, maxLen) {
  return String(str || 'Pembalap')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen) || 'Pembalap';
}

async function kvCommand(args) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.result;
}

async function getEntries(key) {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    const raw = await kvCommand(['GET', key]);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (_e) {
        return [];
      }
    }
    return [];
  }
  return memoryStore[key] || [];
}

async function saveEntries(key, entries) {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    await kvCommand(['SET', key, JSON.stringify(entries)]);
    return 'kv';
  }
  memoryStore[key] = entries;
  return 'memory';
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    if (req.method === 'GET') {
      const course = sanitizeText(req.query.course || 'skyward', 24);
      const mode = sanitizeText(req.query.mode || 'race', 16);
      const key = `lb:${course}:${mode}`;
      const entries = await getEntries(key);
      const storage = process.env.KV_REST_API_URL ? 'kv' : 'memory';
      return res.status(200).json({ ok: true, storage, entries });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const course = sanitizeText(body.course || 'skyward', 24);
      const mode = sanitizeText(body.mode || 'race', 16);
      const name = sanitizeText(body.name || 'Pembalap', 18);
      const rig = sanitizeText(body.rig || 'classic', 16);
      const time = Number(body.time);

      if (!Number.isFinite(time) || time <= 1 || time > 3600) {
        return res.status(400).json({ ok: false, error: 'Invalid race time' });
      }

      const key = `lb:${course}:${mode}`;
      const entries = await getEntries(key);
      const roundedTime = Math.round(time * 100) / 100;
      const existingIdx = entries.findIndex((e) => e.name.toLowerCase() === name.toLowerCase());
      if (existingIdx >= 0) {
        if (roundedTime < entries[existingIdx].time) {
          entries[existingIdx] = { name, rig, time: roundedTime, at: new Date().toISOString().slice(0, 10) };
        }
      } else {
        entries.push({
          name,
          rig,
          time: roundedTime,
          at: new Date().toISOString().slice(0, 10),
        });
      }
      entries.sort((a, b) => a.time - b.time);
      const top = entries.slice(0, 15);
      const storage = await saveEntries(key, top);

      return res.status(200).json({ ok: true, storage, total: entries.length, entries: top });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message || 'Server error' });
  }
};
