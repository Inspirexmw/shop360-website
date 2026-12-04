const LIMITS = { name: 100, business: 120, email: 254, phone: 50, industry: 80, message: 2000, website: 300 };
const RECIPIENT = 'hello@shop360.africa';

module.exports = async function demoRequest(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).json({ ok: false });
  if (Number(req.headers['content-length']) > 16000) return res.status(413).json({ ok: false });
  // Accept browser submissions only from this deployment. This is not a rate limit.
  try {
    if (new URL(req.headers.origin).host !== req.headers.host) return res.status(403).json({ ok: false });
  } catch {
    return res.status(403).json({ ok: false });
  }
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ ok: false });
  const fields = {};
  for (const [name, max] of Object.entries(LIMITS)) {
    const value = body[name] ?? '';
    if (typeof value !== 'string' || value.length > max) return res.status(400).json({ ok: false });
    fields[name] = value.trim();
  }
  if (fields.website) return res.status(400).json({ ok: false });
  if (!fields.name || !fields.business || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(fields.email)) {
    return res.status(400).json({ ok: false });
  }
  const { RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) return res.status(503).json({ ok: false });
  try {
    const result = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: [RECIPIENT],
        reply_to: fields.email,
        subject: 'New Shop360 demo request',
        text: `Name: ${fields.name}\nBusiness: ${fields.business}\nEmail: ${fields.email}\nPhone: ${fields.phone || 'Not provided'}\nBusiness type: ${fields.industry || 'Not provided'}\n\nMessage:\n${fields.message || 'Not provided'}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!result.ok) return res.status(502).json({ ok: false });
    const receipt = await result.json();
    if (!receipt?.id) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ ok: false });
  }
};
