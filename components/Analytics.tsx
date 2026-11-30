'use client';

import Script from 'next/script';
import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { captureAttribution, flushPendingEvents, trackEvent } from '@/lib/analytics';
import { recordVisitorPage, startVisitorMonitoring, subscribeToVisitorPreference, visitorMonitoringAllowed } from '@/lib/visitor-monitoring';
import { notifyVisitorArrival } from '@/lib/visitor-email-client';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-3JP7ZM2MXT';

export default function Analytics({ emailAlerts = false }: { emailAlerts?: boolean }) {
  const pathname = usePathname();
  const monitor = useSyncExternalStore(subscribeToVisitorPreference, visitorMonitoringAllowed, () => false);

  useEffect(() => {
    if (monitor) return startVisitorMonitoring();
  }, [monitor]);

  useEffect(() => {
    if (monitor) recordVisitorPage(pathname);
  }, [monitor, pathname]);

  useEffect(() => {
    if (!emailAlerts || !monitor) return;
    const notify = () => { void notifyVisitorArrival(); };
    notify();
    const retry = window.setTimeout(notify, 30000);
    document.addEventListener('visibilitychange', notify);
    window.addEventListener('online', notify);
    return () => {
      window.clearTimeout(retry);
      document.removeEventListener('visibilitychange', notify);
      window.removeEventListener('online', notify);
    };
  }, [emailAlerts, monitor, pathname]);

  useEffect(() => {
    const flush = () => flushPendingEvents();
    window.addEventListener('bindbuilds:analytics-ready', flush);
    flush();
    return () => window.removeEventListener('bindbuilds:analytics-ready', flush);
  }, []);

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    if (!GA_ID) return;
    const seen = new Set<number>();
    const thresholds = [25, 50, 75, 90];
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (height <= 0) return;
      const percent = Math.round(window.scrollY / height * 100);
      for (const threshold of thresholds) {
        if (percent >= threshold && !seen.has(threshold)) {
          seen.add(threshold);
          trackEvent('scroll_depth', { page_path: window.location.pathname, percent_scrolled: threshold });
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!GA_ID) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const anchor = target?.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const linkText = (anchor.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
      const region = anchor.closest('header,nav,section,footer,aside');
      const ctaLocation = region?.id || (region?.tagName || 'page').toLowerCase();
      const base = { page_path: window.location.pathname, link_text: linkText, cta_location: ctaLocation };

      if (href.startsWith('tel:')) trackEvent('call_click', base);
      else if (href.includes('wa.me')) trackEvent('whatsapp_click', base);
      else if (href.startsWith('/start-a-project')) trackEvent('project_cta_click', base);
      else if (href.startsWith('/cost-calculator')) trackEvent('calculator_cta_click', base);
      else if (href.startsWith('/review') || href.includes('g.page/r/')) trackEvent('review_click', base);
      else {
        try {
          const url = new URL(anchor.href, window.location.href);
          if (url.origin !== window.location.origin) trackEvent('outbound_click', { ...base, link_domain: url.hostname.replace(/^www\./, '') });
        } catch {}
      }
      if (anchor.closest('#confidence-before-commit') || anchor.closest('.aboutTransparency') || anchor.closest('.enquiryConfidence')) {
        trackEvent('trust_evidence_click', { ...base, destination: anchor.pathname.split('?')[0] });
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  if (!GA_ID) return null;

  return <>
    <Script src={'https://www.googletagmanager.com/gtag/js?id=' + GA_ID} strategy="afterInteractive" />
    <Script id="bind-builds-ga4" strategy="afterInteractive" onReady={flushPendingEvents}>{
      `window.dataLayer=window.dataLayer||[];
      function gtag(){dataLayer.push(arguments);}
      window.gtag=gtag;
      gtag('js',new Date());
      gtag('config',${JSON.stringify(GA_ID)},{send_page_view:false});
      var landing=new URL(location.origin+location.pathname);
      var incoming=new URLSearchParams(location.search);
      ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid'].forEach(function(key){
        if(incoming.has(key)) landing.searchParams.set(key,incoming.get(key));
      });
      gtag('event','page_view',{page_location:landing.href,page_title:document.title});
      window.dispatchEvent(new Event('bindbuilds:analytics-ready'));`

    }</Script>
  </>;
}
