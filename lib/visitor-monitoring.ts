import { packages, site } from './site.ts';

const widgetUrl = 'https://embed.tawk.to/6b0dc132344a8a3cff02ced8/default';
const optOutKey = 'bindbuilds_visitor_monitoring_off';
const preferenceEvent = 'bindbuilds:visitor-preference';
let tabPreference: boolean | undefined;

export function browserRequestsPrivacy() {
  if (typeof navigator === 'undefined') return false;
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean };
  return browser.globalPrivacyControl === true || browser.doNotTrack === '1';
}

export function visitorMonitoringAllowed() {
  if (typeof window === 'undefined' || browserRequestsPrivacy()) return false;
  if (tabPreference !== undefined) return tabPreference;
  try { return window.localStorage.getItem(optOutKey) !== '1'; }
  catch { return true; }
}

export function setVisitorMonitoringAllowed(allowed: boolean) {
  try {
    if (allowed) window.localStorage.removeItem(optOutKey);
    else window.localStorage.setItem(optOutKey, '1');
    tabPreference = undefined;
  } catch { tabPreference = allowed; }
  window.dispatchEvent(new Event(preferenceEvent));
}

export function subscribeToVisitorPreference(update: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === optOutKey || event.key === null) {
      tabPreference = undefined;
      update();
    }
  };
  window.addEventListener(preferenceEvent, update);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(preferenceEvent, update);
    window.removeEventListener('storage', onStorage);
  };
}

const actionNames = new Map([
  ['package_preference_preview', 'package-previewed'],
  ['package_selected', 'package-selected'],
  ['calculator_started', 'calculator-started'],
  ['estimate_pdf_download', 'estimate-pdf-downloaded'],
  ['whatsapp_click', 'whatsapp-tapped'],
  ['call_click', 'call-tapped'],
  ['project_enquiry', 'enquiry-received'],
]);

type Activity = { name: string; page: string; packageName?: string };
type Widget = {
  onBeforeLoad?: () => void;
  onLoad?: () => void;
  hideWidget?: () => void;
  shutdown?: () => void;
  addEvent?: (name: string, fields: Record<string, string>, done: (error?: string) => void) => void;
};
type WidgetWindow = Window & { Tawk_API?: Widget; Tawk_LoadStart?: Date };
let record: ((activity: Activity) => void) | undefined;

export function recordVisitorAction(name: string, packageName?: unknown) {
  const action = actionNames.get(name);
  if (!record || !action) return;
  const tier = packages.find(item => item.name === packageName);
  record({ name: action, page: window.location.pathname, packageName: tier?.name });
}

export function recordVisitorPage(path: string) {
  record?.({ name: 'page-viewed', page: path });
}

export function startVisitorMonitoring() {
  if (window.location.origin !== site.url || !visitorMonitoringAllowed()) return;

  // Give the widget a clean document. Its own automatic URL/referrer capture
  // should never see campaign queries, legacy enquiry links or form controls.
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'Visitor monitoring';
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.referrerPolicy = 'no-referrer';
  frame.src = '/visitor-monitor.html';
  const pending: Activity[] = [];
  let lastPage: string | undefined;
  let host: WidgetWindow | null = null;
  let ready = false;

  function setPage(page: string) {
    if (!host || host.location.pathname === page) return;
    // Replacing the frame URL keeps the Back button's history intact.
    host.history.replaceState(null, '', host.location.origin + page);
    host.document.title = page === '/' ? 'Bind Builds' : 'Bind Builds ' + page;
  }

  function deliver(activity: Activity) {
    const fields: Record<string, string> = { page: activity.page };
    if (activity.packageName) fields.package = activity.packageName;
    try {
      setPage(activity.page);
      host?.Tawk_API?.addEvent?.(activity.name, fields, () => {});
    } catch { /* Optional monitoring must not interrupt an enquiry or a download. */ }
  }

  const receive = (activity: Activity) => {
    if (activity.name === 'page-viewed') {
      if (activity.page === lastPage) return;
      lastPage = activity.page;
    }
    if (ready) deliver(activity);
    else {
      if (pending.length === 40) pending.shift();
      pending.push(activity);
    }
  };
  record = receive;
  frame.onload = () => {
    host = frame.contentWindow as WidgetWindow | null;
    if (!host) return;
    setPage(pending[0]?.page ?? window.location.pathname);
    host.Tawk_LoadStart = new Date();
    const hide = () => host?.Tawk_API?.hideWidget?.();
    host.Tawk_API = {
      onBeforeLoad: hide,
      onLoad: () => {
        hide();
        ready = true;
        pending.splice(0).forEach(deliver);
      },
    };
    const script = host.document.createElement('script');
    script.src = widgetUrl;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onerror = () => {
      pending.length = 0;
      if (record === receive) record = undefined;
    };
    host.document.head.appendChild(script);
  };
  document.body.appendChild(frame);

  return () => {
    if (record === receive) record = undefined;
    pending.length = 0;
    frame.onload = null;
    try { host?.Tawk_API?.shutdown?.(); } catch { /* Removing the frame also disconnects it. */ }
    host = null;
    frame.remove();
  };
}
