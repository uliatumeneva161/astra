/* Mirror runtime for all-zodiac-signs.com: Google Tag Manager, dataLayer events and AdSense units.
   Same pattern as the Mystic Owl 7 Days of Love mirror export (seven-days mirror runtime). */
(() => {
  'use strict';
  const config = window.AZS_DAILY4U || {};
  const enabled = config.tagsEnabled === true;
  const validClient = /^ca-pub-\d{16}$/.test(config.adClient || '');
  const validGtm = /^GTM-[A-Z0-9]+$/.test(config.gtm || '');
  window.dataLayer = window.dataLayer || [];
  if (enabled && validGtm) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(config.gtm);
    document.head.appendChild(script);
  }
  let initialized = false;
  const events = new Set(['day_view', 'day_nav', 'locked_tap', 'sign_pick', 'card_pick', 'card_reveal', 'love_check', 'roast_view', 'roast_copy', 'ritual_start', 'ritual_done', 'more_click', 'go']);
  const eager = new Set(['ad-today', 'ad-week']);
  window.AZSDaily4U = {
    track(name, values) {
      if (!events.has(name)) return false;
      window.dataLayer.push(Object.assign({ event: 'daily4u_' + name }, values));
      return true;
    },
    initializeAds() {
      if (initialized || !enabled || !validClient) return false;
      initialized = true;
      const queue = window.adsbygoogle = window.adsbygoogle || [];
      if (navigator.globalPrivacyControl === true) queue.requestNonPersonalizedAds = 1;
      if (!document.querySelector('script[data-azs-ads]')) {
        const script = document.createElement('script');
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.dataset.azsAds = 'true';
        script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(config.adClient);
        document.head.appendChild(script);
      }
      const request = unit => {
        if (unit.dataset.requested === 'true') return;
        const slot = config.slots?.[unit.id.replace('ad-', '')];
        if (!/^\d{10}$/.test(slot || '')) return;
        const ins = unit.querySelector('ins');
        ins.dataset.adClient = config.adClient;
        ins.dataset.adSlot = slot;
        unit.dataset.requested = 'true';
        unit.hidden = false;
        try { queue.push({}); } catch { unit.hidden = true; }
        const observer = new MutationObserver(() => {
          if (ins.dataset.adStatus === 'unfilled') { unit.hidden = true; observer.disconnect(); }
        });
        observer.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
      };
      const lazy = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) { request(entry.target); lazy.unobserve(entry.target); } });
      }, { rootMargin: '800px' }) : null;
      document.querySelectorAll('.ad-unit').forEach(unit => {
        const slot = config.slots?.[unit.id.replace('ad-', '')];
        if (!/^\d{10}$/.test(slot || '')) return;
        if (eager.has(unit.id) || !lazy) request(unit);
        else { unit.hidden = false; lazy.observe(unit); }
      });
      if (config.anchor === true) queue.push({ google_ad_client: config.adClient, enable_page_level_ads: true, overlays: { bottom: true } });
      return true;
    },
  };
})();
