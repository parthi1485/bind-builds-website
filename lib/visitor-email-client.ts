import { site } from './site.ts';
import { visitorMonitoringAllowed } from './visitor-monitoring.ts';

const key = 'bindbuilds_visit_email_v1';
const idle = 30 * 60 * 1000;
type Visit = { id: string; page: string; lastSeen: number; sent: boolean };

// Refreshes, other tabs and retries share one arrival ID.
export async function notifyVisitorArrival(): Promise<void> {
  if (window.location.origin !== site.url || document.visibilityState !== 'visible' || !visitorMonitoringAllowed()) return;
  async function notify() {
    if (!visitorMonitoringAllowed() || document.visibilityState !== 'visible') return;
    const now = Date.now();
    const saved = window.localStorage.getItem(key);
    let visit: Visit | undefined;
    try { if (saved) visit = JSON.parse(saved) as Visit; } catch { /* Replace an invalid session. */ }
    if (!visit?.id || !Number.isFinite(visit.lastSeen) || visit.lastSeen > now || now - visit.lastSeen >= idle) {
      visit = { id: crypto.randomUUID(), page: window.location.pathname, lastSeen: now, sent: false };
    }
    visit.lastSeen = now;
    window.localStorage.setItem(key, JSON.stringify(visit));
    if (visit.sent) return;
    const response = await fetch('/api/visitor-arrival', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: visit.id, page: visit.page }),
      keepalive: true, signal: AbortSignal.timeout(22000),
    });
    if (response.status === 204 && visitorMonitoringAllowed()) {
      const current = JSON.parse(window.localStorage.getItem(key) || 'null') as Visit | null;
      if (current?.id === visit.id) window.localStorage.setItem(key, JSON.stringify({ ...current, sent: true }));
    }
  }
  try {
    if (navigator.locks) await navigator.locks.request(key, notify);
    else await notify();
  } catch { /* Blocked storage or a mail outage must not affect the page. */ }
}
