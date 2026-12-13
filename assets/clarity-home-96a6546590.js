// Measure the parent-facing sales page only. No tags on the sample, PDFs or checkout.
(() => {
  if (document.body.dataset.page !== 'home' ||
      !['lessondrawer.shop', 'www.lessondrawer.shop'].includes(location.hostname) ||
      !['/', '/index.html'].includes(location.pathname)) return;

  const params = new URLSearchParams(location.search);
  const choice = 'ld_clarity';
  const control = document.getElementById('clarity-choice');
  if (!control || window.clarity) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1') {
    control.textContent = 'Clarity is off in this browser.';
    control.disabled = true;
    control.hidden = false;
    return;
  }

  // Keep prior opt-outs in force unless a visitor changes this specific preference.
  function optedOut() {
    const saved = localStorage.getItem(choice);
    if (saved === 'off' || saved === 'on') return saved === 'off';
    return localStorage.getItem('lesson-drawer:optional-analytics') === 'declined' ||
      localStorage.getItem('lesson-site-analytics-v1') === 'no';
  }
  let off;
  try {
    off = optedOut();
    if (params.get('qa') === '1' || localStorage.getItem('ld_qa') === '1') return;
  } catch { return; }

  control.textContent = off ? 'Turn on Clarity' : 'Turn off Clarity';
  control.hidden = false;
  control.addEventListener('click', () => {
    try {
      localStorage.setItem(choice, off ? 'on' : 'off');
    } catch {
      control.textContent = 'Could not save. Please check browser storage.';
      return;
    }
    location.reload();
  });
  function checkPreference() {
    try { if (off !== optedOut()) location.reload(); } catch { /* Storage unavailable. */ }
  }
  window.addEventListener('storage', checkPreference);
  window.addEventListener('pageshow', checkPreference);
  if (off) return;

  // Skip unexpected URL fields. Only fixed labels go into custom tags and events.
  const campaign = /^(?:utm_[a-z0-9_]+|qa|audience|fbclid|gclid|msclkid|ttclid|wbraid|gbraid|sck|ref|affiliate|subid|ad_id|adset_id|campaign_id|placement|source|site_source_name|drawer_ad|wacid|wasid|waid)$/i;
  for (const [key, value] of params) {
    if (!campaign.test(key) || /email|phone|token|password/i.test(key) || /@|%40/i.test(value)) return;
  }
  if (/[=@?]|%40/i.test(location.hash)) return;

  window.clarity = function () {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };
  window.clarity('consentv2', {ad_Storage: 'denied', analytics_Storage: 'denied'});
  window.clarity('set', 'page_type', 'product');
  const hero = params.get('utm_content');
  window.clarity('set', 'lesson_hero', document.body.dataset.lesson || (['ld_bw_sheet', 'ld_family_reprints'].includes(hero) ? hero : 'weekly_plan'));
  if (params.has('fbclid') || ['fb','meta','instagram','ig'].includes(params.get('utm_source'))) window.clarity('set', 'landing_source', 'meta');
  if (params.get('utm_source') === 'qa') window.clarity('set', 'traffic_type', 'qa');
  window.clarity('event', 'lesson_product_landing');

  window.clarity('set', 'store_release', 'preview_dec13_v1');
  const script = document.createElement('script');
  script.async = true;
  script.fetchPriority = 'low';
  script.src = 'https://www.clarity.ms/tag/zkzy7s5que';
  document.head.appendChild(script);

  // Preserve the hero-only series and count exposure to any purchase link separately.
  if ('IntersectionObserver' in window && typeof document.querySelectorAll === 'function') {
    const offers = document.querySelectorAll('[data-buy][data-position]');
    let heroSeen = false;
    let anySeen = false;
    const observer = new window.IntersectionObserver(entries => {
      if (document.hidden) return;
      const modal = document.querySelector('dialog[open]');
      for (const entry of entries) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.8) continue;
        if (modal && !modal.contains(entry.target)) continue;
        if (!anySeen) {
          anySeen = true;
          window.clarity('event', 'lesson_any_offer_visible');
        }
        if (entry.target.dataset.position === 'top' && !heroSeen) {
          heroSeen = true;
          window.clarity('event', 'lesson_offer_visible');
        }
      }
      if (heroSeen) observer.disconnect();
    }, {threshold: 0.8});
    const observe = () => {
      if (heroSeen || document.hidden) return;
      observer.disconnect();
      for (const offer of offers) observer.observe(offer);
    };
    document.addEventListener('visibilitychange', observe);
    document.addEventListener('close', observe, true);
    window.addEventListener('pageshow', observe);
    observe();
  }
  document.addEventListener('toggle', e => {
    if (!e.target.open || !e.target.closest('#questions')) return;
    window.clarity('event','lesson_faq_open');
    const topic = e.target.dataset.topic;
    if (['sequence', 'delivery', 'price', 'age', 'start', 'supplies', 'reprints', 'refund'].includes(topic)) {
      window.clarity('event', 'lesson_faq_' + topic);
    }
  }, true);
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[data-buy], a[data-show], a[data-sample]');
    if (!link) {
      if (e.target.closest('a[href="#inside"]')) window.clarity('event','lesson_contents_click');
      if (e.target.closest('a[data-guide]')) window.clarity('event','lesson_guide_open');
      if (e.target.id === 'pair') window.clarity('event','lesson_preview_switch');
      return;
    }
    if (link.hasAttribute('data-buy')) {
      const position = link.dataset.position;
      if (['top', 'contents', 'preview', 'floating', 'bottom'].includes(position)) {
        window.clarity('set', 'checkout_position', position);
      }
      window.clarity('event', 'lesson_checkout_click');
    }
    else if (link.hasAttribute('data-show')) window.clarity('event', 'lesson_worksheet_preview');
    else window.clarity('event', link.dataset.sample === 'preview' ? 'lesson_sample_online' : 'lesson_sample_pdf');
  }, true);
})();
