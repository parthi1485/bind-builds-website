import { userAgent } from 'next/server';
import sitemap from '@/app/sitemap';
import { site } from '@/lib/site';
import { emailRelay, safeCity, signArrival } from '@/lib/visitor-email-server';

const pages = new Set(sitemap().map(entry => new URL(entry.url).pathname));
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  const headers = request.headers;
  if (process.env.VERCEL_ENV !== 'production' || headers.get('origin') !== site.url ||
      new URL(request.url).origin !== site.url || (headers.has('sec-fetch-site') && headers.get('sec-fetch-site') !== 'same-origin')) return reply(403);
  if (headers.get('sec-gpc') === '1' || headers.get('dnt') === '1') return reply(204);
  const relay = emailRelay(process.env.VISITOR_EMAIL_RELAY);
  if (!relay) return reply(503);
  if (headers.get('content-type')?.split(';')[0] !== 'application/json') return reply(415);
  if (Number(headers.get('content-length')) > 512) return reply(413);
  let input;
  try {
    const body = await request.text();
    if (body.length > 512) return reply(413);
    input = JSON.parse(body);
  } catch { return reply(400); }
  if (!input || typeof input.id !== 'string' || !uuid.test(input.id) || !pages.has(input.page)) return reply(400);
  const agent = userAgent(request);
  if (agent.isBot || !headers.get('user-agent')) return reply(204);
  const now = Date.now();
  const country = headers.get('x-vercel-ip-country') || '';
  const ip = headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  const message = JSON.stringify({
    id: input.id, at: now, page: input.page,
    device: agent.device.type || (agent.os.name ? 'desktop' : 'unknown'),
    os: agent.os.name || 'Unknown OS', browser: agent.browser.name || 'Unknown browser',
    city: safeCity(headers.get('x-vercel-ip-city')),
    country: /^[A-Z]{2}$/.test(country) ? (new Intl.DisplayNames(['en'], { type: 'region' }).of(country) || country) : '',
    // The relay uses this rotating key for short-term pacing. Never put it in mail.
    pace: ip ? signArrival(relay.key, new Date(now).toISOString().slice(0, 10) + '|' + ip).slice(0, 24) : '',
  });
  try {
    const response = await fetch(relay.url, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ message, signature: signArrival(relay.key, message) }),
      cache: 'no-store', signal: AbortSignal.timeout(18000),
    });
    if (!response.ok) return reply(503);
    const result = await response.json();
    if (result.status === 'sent' || result.status === 'duplicate') return reply(204);
    if (result.status === 'limited') return reply(429);
    return reply(503);
  } catch { return reply(503); }
}
