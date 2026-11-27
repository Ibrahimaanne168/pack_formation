/**
 * API ROUTE : /api/stats
 * Fournit les métriques du tableau de bord d'administration
 */
export default async function handler(req, res) {
  const token = req.query.token || req.headers['x-admin-token'];
  const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin2026';

  // Sécurité : Vérification du code d'accès
  if (token !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Code d’accès incorrect.' });
  }

  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  // Si Vercel KV n'est pas encore branché
  if (!kvUrl || !kvToken) {
    return res.status(200).json({
      configured: false,
      message: "Base de données Vercel KV non détectée.",
      summary: { total_visits: 0, clicks_buy: 0, clicks_wa: 0, today_visits: 0 },
      countries: {},
      devices: {},
      recent: []
    });
  }

  try {
    const today = new Date().toISOString().slice(0, 10);

    // Réinitialisation si demandée
    if (req.query.action === 'reset' && req.method === 'POST') {
      await fetch(`${kvUrl}/pipeline`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${kvToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([
          ['DEL', 'pack_stats:summary'],
          ['DEL', 'pack_stats:countries'],
          ['DEL', 'pack_stats:devices'],
          ['DEL', 'pack_stats:recent_log'],
          ['DEL', `pack_stats:day:${today}`]
        ])
      });
      return res.status(200).json({ ok: true, reset: true });
    }

    const commands = [
      ['HGETALL', 'pack_stats:summary'],
      ['HGETALL', 'pack_stats:countries'],
      ['HGETALL', 'pack_stats:devices'],
      ['LRANGE', 'pack_stats:recent_log', 0, 49],
      ['HGETALL', `pack_stats:day:${today}`]
    ];

    const resp = await fetch(`${kvUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${kvToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(commands)
    });

    const data = await resp.json();

    const toObj = arr => {
      const obj = {};
      if (!Array.isArray(arr)) return obj;
      for (let i = 0; i < arr.length; i += 2) {
        obj[arr[i]] = parseInt(arr[i + 1], 10) || 0;
      }
      return obj;
    };

    const summary = toObj(data[0]?.result);
    const countries = toObj(data[1]?.result);
    const devices = toObj(data[2]?.result);
    const recent = (data[3]?.result || []).map(str => {
      try { return JSON.parse(str); } catch (e) { return null; }
    }).filter(Boolean);
    const todayStats = toObj(data[4]?.result);

    return res.status(200).json({
      configured: true,
      summary: {
        total_visits: summary.total_visits || 0,
        clicks_buy: summary.clicks_buy || 0,
        clicks_wa: summary.clicks_wa || 0,
        today_visits: todayStats.visits || 0,
        today_clicks_buy: todayStats.clicks_buy || 0,
        today_clicks_wa: todayStats.clicks_wa || 0
      },
      countries,
      devices,
      recent
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
