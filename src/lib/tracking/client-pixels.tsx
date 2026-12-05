'use client';

import { useEffect } from 'react';

export function ClientPixels() {
  useEffect(() => {
    let cancelled = false;
    fetch('/api/store')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const s = data?.settings || {};
        const w = window as any;

        // Meta Pixel
        if (s.metaPixelId) {
          if (!w.fbq) {
            (function (f: any, b: any, e: any, v: any, n?: any, t?: any, s?: any) {
              if (f.fbq) return;
              n = f.fbq = function () {
                n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
              };
              if (!f._fbq) f._fbq = n;
              n.push = n;
              n.loaded = true;
              n.version = '2.0';
              n.queue = [];
              t = b.createElement(e);
              t.async = true;
              t.src = v;
              s = b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t, s);
            })(w, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
          }
          w.fbq('init', s.metaPixelId);
          w.fbq('track', 'PageView');
        }

        // TikTok Pixel
        if (s.tiktokPixelId) {
          w.ttq = w.ttq || [];
          (function (w: any, d: any, t: any) {
            w.TiktokAnalyticsObject = t;
            const ttq = (w[t] = w[t] || []);
            ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
            ttq.setAndDefer = function (t: any, e: any) {
              t[e] = function () {
                t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
              };
            };
            for (let i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
            ttq.instance = function (t: any) {
              const e = ttq._i[t] || [];
              for (let n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]);
              return e;
            };
            ttq.load = function (e: any, n: any) {
              const i = 'https://analytics.tiktok.com/i18n/pixel/events.js';
              ttq._i = ttq._i || {};
              ttq._i[e] = [];
              ttq._i[e]._u = i;
              ttq._t = ttq._t || {};
              ttq._t[e] = +new Date();
              ttq._o = ttq._o || {};
              ttq._o[e] = n || {};
              const a = document.createElement('script');
              a.type = 'text/javascript';
              a.async = true;
              a.src = i + '?sdkid=' + e + '&lib=' + t;
              const r = document.getElementsByTagName('script')[0];
              r?.parentNode?.insertBefore(a, r);
            };
            ttq.load(s.tiktokPixelId);
            ttq.page();
          })(w, document, 'ttq');
        }

        // Snap Pixel
        if (s.snapPixelId) {
          (function (e: any, t: any, n: any) {
            if (e.snaptr) return;
            const a: any = (e.snaptr = function () {
              a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments);
            });
            a.queue = [];
            const s = t.createElement('script');
            s.async = true;
            s.src = n;
            t.head.appendChild(s);
          })(w, document, 'https://sc-static.net/scevent.min.js');
          w.snaptr('init', s.snapPixelId);
          w.snaptr('track', 'PAGE_VIEW');
        }

        // GA4
        if (s.ga4MeasurementId) {
          const script = document.createElement('script');
          script.async = true;
          script.src = `https://www.googletagmanager.com/gtag/js?id=${s.ga4MeasurementId}`;
          document.head.appendChild(script);
          w.dataLayer = w.dataLayer || [];
          function gtag(...args: any[]) {
            w.dataLayer.push(...args);
          }
          w.gtag = gtag;
          gtag('js', new Date());
          gtag('config', s.ga4MeasurementId);
        }

        // tracker
        w.__matagerTrack = function (eventName: string, payload: any, eventId?: string) {
          try {
            if (w.fbq) w.fbq('track', eventName, payload || {}, eventId ? { eventID: eventId } : {});
            if (w.ttq) w.ttq.track(eventName, payload || {});
            if (w.snaptr) w.snaptr('track', eventName, payload || {});
            if (w.gtag) w.gtag('event', eventName, payload || {});
          } catch (e) {
            console.error('track error', e);
          }
        };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}

export default ClientPixels;
