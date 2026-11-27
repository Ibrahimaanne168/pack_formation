/**
 * API ROUTE : /api/track
 * Enregistre les visites et les clics avec détection automatique du pays via Vercel
 */
export default async function handler(req, res) {
  // CORS & Méthode
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    let body = {};
    if (typeof req.body === 'string') {
      try { body = JSON.parse(req.body); } catch (e) {}
    } else if (req.body) {
      body = req.body;
    }

    const eventType = body.event || 'visit'; // 'visit', 'click_buy', 'click_wa'
    const device = body.device || 'mobile';

    // Détection automatique du pays et de la ville par l'Edge Network de Vercel
    const country = req.headers['x-vercel-ip-country'] || 'SN';
    const city = req.headers['x-vercel-ip-city'] ? decodeURIComponent(req.headers['x-vercel-ip-city']) : '';

    const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
    const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

    if (kvUrl && kvToken) {
      const now = new Date();
      const today = now.toISOString().slice(0, 10); // 'YYYY-MM-DD'

      const commands = [
        // Cumuls globaux
        ['HINCRBY', 'pack_stats:summary', 'total_visits', eventType === 'visit' ? 1 : 0],
        ['HINCRBY', 'pack_stats:summary', 'clicks_buy', eventType === 'click_buy' ? 1 : 0],
        ['HINCRBY', 'pack_stats:summary', 'clicks_wa', eventType === 'click_wa' ? 1 : 0],
        
        // Cumuls du jour
        ['HINCRBY', `pack_stats:day:${today}`, 'visits', eventType === 'visit' ? 1 : 0],
        ['HINCRBY', `pack_stats:day:${today}`, 'clicks_buy', eventType === 'click_buy' ? 1 : 0],
        ['HINCRBY', `pack_stats:day:${today}`, 'clicks_wa', eventType === 'click_wa' ? 1 : 0],

        // Répartition par pays et appareil
        ['HINCRBY', 'pack_stats:countries', country, 1],
        ['HINCRBY', 'pack_stats:devices', device, 1],

        // Journal récent (50 derniers événements)
        ['LPUSH', 'pack_stats:recent_log', JSON.stringify({
          time: now.toISOString(),
          event: eventType,
          country,
          city,
          device
        })],
        ['LTRIM', 'pack_stats:recent_log', 0, 49]
      ];

      await fetch(`${kvUrl}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kvToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(commands)
      });
    }

    return res.status(200).json({ ok: true, country });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
