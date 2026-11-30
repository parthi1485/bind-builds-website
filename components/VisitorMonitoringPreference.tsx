'use client';

import { useSyncExternalStore } from 'react';
import {
  browserRequestsPrivacy, setVisitorMonitoringAllowed, subscribeToVisitorPreference, visitorMonitoringAllowed,
} from '@/lib/visitor-monitoring';

export default function VisitorMonitoringPreference() {
  const allowed = useSyncExternalStore(subscribeToVisitorPreference, visitorMonitoringAllowed, () => false);
  const blocked = useSyncExternalStore(subscribeToVisitorPreference, browserRequestsPrivacy, () => false);
  return <p>
    <label><input type="checkbox" checked={allowed} disabled={blocked}
      onChange={event => setVisitorMonitoringAllowed(event.target.checked)} /> Allow live visitor monitoring in this browser</label>
    {blocked && <span> · Your browser’s privacy signal has turned monitoring off.</span>}
  </p>;
}
