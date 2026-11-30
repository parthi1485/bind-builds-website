import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trackEvent, flushPendingEvents } from '../lib/analytics.ts';
import {
  recordVisitorPage, setVisitorMonitoringAllowed, startVisitorMonitoring,
  visitorMonitoringAllowed,
} from '../lib/visitor-monitoring.ts';

test('live activity uses clean paths and known actions independently of GA4 readiness', t => {
  const origin = 'https://www.bindbuilds.com';
  const window = new EventTarget();
  const storage = new Map();
  window.location = new URL(origin + '/packages?notes=private#phone');
  window.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  };
  const events = [], ga = [];
  const host = {
    location: new URL(origin + '/visitor-monitor.html'),
    history: { replaceState: (_state, _title, url) => { host.location = new URL(url); } },
    document: { head: { appendChild: () => {} }, createElement: () => ({}) },
  };
  const frame = { contentWindow: host, setAttribute() {}, remove() {} };
  const document = { body: { appendChild() {} }, createElement: () => frame };
  for (const [name, value] of Object.entries({ window, document, navigator: {} })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => previous ? Object.defineProperty(globalThis, name, previous) : delete globalThis[name]);
  }

  const stop = startVisitorMonitoring();
  recordVisitorPage('/packages');
  recordVisitorPage('/packages');
  trackEvent('package_preference_preview', { package_name: 'Signature', notes: 'private' });
  frame.onload();
  assert.equal(frame.referrerPolicy, 'no-referrer');
  assert.equal(frame.hidden, true);
  assert.equal(host.location.href, origin + '/packages');
  host.Tawk_API.addEvent = (name, fields) => events.push({ name, fields });
  host.Tawk_API.onLoad();
  window.gtag = (...args) => ga.push(args);
  flushPendingEvents();
  window.location = new URL(origin + '/contact?email=private');
  recordVisitorPage('/contact');
  trackEvent('project_enquiry_error');
  trackEvent('project_enquiry', { package_name: 'private', phone: 'private' });
  assert.deepEqual(events, [
    { name: 'page-viewed', fields: { page: '/packages' } },
    { name: 'package-previewed', fields: { page: '/packages', package: 'Signature' } },
    { name: 'page-viewed', fields: { page: '/contact' } },
    { name: 'enquiry-received', fields: { page: '/contact' } },
  ]);
  assert.deepEqual(ga.map(args => args[1]), ['package_preference_preview', 'project_enquiry_error', 'project_enquiry']);
  stop();

  setVisitorMonitoringAllowed(false);
  assert.equal(startVisitorMonitoring(), undefined);
  setVisitorMonitoringAllowed(true);
  globalThis.navigator.globalPrivacyControl = true;
  assert.equal(visitorMonitoringAllowed(), false);
  globalThis.navigator.globalPrivacyControl = false;
  globalThis.navigator.doNotTrack = '1';
  assert.equal(visitorMonitoringAllowed(), false);
  globalThis.navigator.doNotTrack = '0';
  window.location = new URL('https://preview.example');
  assert.equal(startVisitorMonitoring(), undefined);
});
