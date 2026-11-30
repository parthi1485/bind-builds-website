import { createHmac } from 'node:crypto';

export function emailRelay(config: string | undefined) {
  if (!config) return null;
  try {
    const url = new URL(config);
    const key = url.hash.slice(1);
    if (url.origin !== 'https://script.google.com' || url.username || url.password || url.search ||
        !/^\/macros\/s\/[\w-]+\/exec$/.test(url.pathname) || !/^[a-f0-9]{64}$/.test(key)) return null;
    url.hash = '';
    return { url: url.href, key };
  } catch { return null; }
}

export function safeCity(header: string | null) {
  if (!header) return '';
  try {
    const city = decodeURIComponent(header).trim();
    return /^[\p{L}\p{M} .’'-]{1,64}$/u.test(city) ? city : '';
  } catch { return ''; }
}

export function signArrival(key: string, message: string) {
  return createHmac('sha256', key).update(message, 'utf8').digest('hex');
}
