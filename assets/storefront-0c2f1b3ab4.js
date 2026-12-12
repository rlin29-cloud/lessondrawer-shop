/* Lesson Drawer • acquisition, sample and checkout links */
(() => {
  const query = new URLSearchParams(location.search);
  const page = document.body.dataset.page;
  const home = page === 'home';
  const pixel = '1140002712161412';
  const product = 'product-1';
  const amount = 27;
  const attribution = new URLSearchParams();
  for (const [key, value] of query) {
    if (/^utm_[a-z0-9_]+$/i.test(key) ||
        ['audience', 'fbclid', 'gclid', 'msclkid', 'ttclid', 'sck', 'ref', 'affiliate', 'subid', 'ad_id', 'adset_id', 'campaign_id', 'placement', 'source', 'site_source_name'].includes(key)) {
      attribution.set(key, value);
    }
  }
  const isShop = ['lessondrawer.shop', 'www.lessondrawer.shop'].includes(location.hostname);
  let qa = !isShop || query.get('qa') === '1';
  try {
    if (query.get('qa') === '0') localStorage.removeItem('ld_qa');
    qa = qa || localStorage.getItem('ld_qa') === '1';
  } catch (_) { /* Private browsing may disable persistent storage. */ }

  const checkoutLinks = document.querySelectorAll('a[data-buy]');
  for (const a of document.querySelectorAll('a[data-buy], a[data-internal]')) {
    const dest = new URL(a.href);
    for (const [k, v] of attribution) dest.searchParams.set(k, v);
    if (!a.hasAttribute('data-buy') && query.get('qa') === '1') dest.searchParams.set('qa', '1');
    a.href = dest.href;
  }

  // Keep the default page for unknown tags, including historical numbered ad names.
  if (home) {
    const id = name => document.getElementById(name);
    const modes = new Map([
      ['ld_bw_sheet', ['Print in black & white.', 'They add the color.', 'Week 1 gives you the plan and the page. Print “the” and let your child color, dot and trace it. Reprint for siblings in your household.']],
      ['ld_family_reprints', ['Two kids, one activity.', 'A copy for each.', 'Pick a page from the weekly plan and print it twice. Each child in your household can color, dot and trace the same word.']]
    ]);
    const variant = query.get('utm_content');
    if (modes.has(variant)) {
      const [lead, promise, intro] = modes.get(variant);
      id('lead').textContent = lead;
      id('promise').textContent = promise;
      id('intro').textContent = intro;
      if (variant === 'ld_family_reprints') {
        const second = document.querySelector('.sheet.back');
        second.src = id('page2').src;
        second.alt = 'A second copy of the same activity for a sibling';
      }
    }
    const dialog = id('worksheet');
    for (const btn of document.querySelectorAll('[data-show]')) {
      btn.addEventListener('click', () => {
        const index = btn.dataset.show;
        const src = id('page' + index);
        if (!dialog.showModal) {
          location.assign(src.src);
          return;
        }
        id('dtitle').textContent = ['Week 1 plan', 'Letter Aa', 'Sight word “the”'][index];
        id('enlarged').src = src.src;
        id('enlarged').alt = src.alt;
        dialog.showModal();
      });
    }
    id('close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

    const first = document.querySelector('.action');
    const last = document.querySelector('.closeout');
    const bar = id('floating-order');
    const narrow = window.matchMedia('(max-width:815px) and (min-height:520px)');
    const refresh = () => {
      bar.hidden = !narrow.matches || first.getBoundingClientRect().bottom > 0 ||
        last.getBoundingClientRect().top < window.innerHeight;
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(refresh);
      observer.observe(first);
      observer.observe(last);
      window.addEventListener('resize', refresh, {passive:true});
      window.addEventListener('pageshow', refresh);
      refresh();
    }
  }

  function track(...args) {
    if (qa || typeof window.fbq !== 'function') return;
    try { window.fbq(...args); } catch (_) { /* An ad blocker must never break a link. */ }
  }
  if (!qa) {
    if (!window.fbq) {
      const fbq = window.fbq = function () {
        if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
        else fbq.queue.push(arguments);
      };
      window._fbq = window._fbq || fbq;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
    }
    track('init', pixel);
    track('track', 'PageView');
    if (home) track('track', 'ViewContent', {
      content_ids: [product], content_type: 'product',
      content_name: 'Lesson Drawer Full-Year Preschool Curriculum (15 PDFs)',
      value: amount, currency: 'USD'
    });
  }

  for (const a of document.querySelectorAll('a[data-sample]')) {
    a.addEventListener('click', () => {
      const event = a.dataset.sample === 'preview' ? 'SamplePreviewClick' : 'SamplePdfClick';
      track('trackCustom', event, {location:page, placement:a.dataset.sample});
    });
  }

  // The checkout link selects this one product. ThriveCart owns checkout and paid order events.
  let sent = false;
  let navigating = false;
  let recovery;
  const reset = () => {
    clearTimeout(recovery);
    navigating = false;
    for (const a of checkoutLinks) a.removeAttribute('aria-busy');
  };
  window.addEventListener('pageshow', reset);
  for (const link of checkoutLinks) {
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (!sent) {
        sent = true;
        track('trackSingle', pixel, 'AddToCart', {
          content_ids:[product], content_type:'product',
          contents:[{id:product,quantity:1,item_price:amount}],
          value:amount, currency:'USD'
        });
      }
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || qa) return;
      e.preventDefault();
      if (navigating) return;
      navigating = true;
      link.setAttribute('aria-busy','true');
      const url = link.href;
      setTimeout(() => location.assign(url), 160);
      recovery = setTimeout(reset, 8000);
    });
  }
})();
