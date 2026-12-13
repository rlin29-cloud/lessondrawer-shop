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
      // Match the first occurrence used by the landing page, even on repeated ad tags.
      if (!attribution.has(key)) attribution.set(key, value);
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

  if (home) {
    const id = name => document.getElementById(name);
    const dialog = id('worksheet');
    const tips = [
      'September, page 8. Pick one skill for today. The activities that go with it follow in the same workbook.',
      'September, page 10. Say “astronaut” and “acorn” together. Hear the two sounds of A? Try tracing next.',
      'September, page 30. Read “the” together, then let your child color, dot or trace the word.',
      'September, page 11. Fill the circles with dots or round stickers.',
      'September, page 22. Show zero fingers, then trace a zero.'
    ];
    const pair = id('pair');
    const plan = document.querySelector('.sheet.plan');
    const activity = document.querySelector('.sheet.activity');
    let openedBy, companion;
    let previewVersion = 0;
    function render(btn) {
      const image = btn.querySelector('img');
      id('dtitle').textContent = btn.dataset.title;
      // Keep the already downloaded page in view until its larger copy is ready.
      const version = ++previewVersion;
      const thumb = image && image.complete && image.naturalWidth ? image.currentSrc : '';
      const status = id('preview-status');
      const page = new Image();
      page.id = 'enlarged';
      page.alt = image ? image.alt : btn.dataset.title;
      page.style.aspectRatio = image
        ? image.getAttribute('width') + ' / ' + image.getAttribute('height')
        : '900 / 1165';
      status.textContent = thumb ? '' : 'Loading page…';
      status.hidden = !!thumb;
      if (thumb) page.src = thumb;
      else page.style.visibility = 'hidden';
      id('enlarged').replaceWith(page);

      if (thumb !== btn.href) {
        const full = new Image();
        full.onload = () => {
          if (version !== previewVersion) return;
          full.id = page.id;
          full.alt = page.alt;
          full.style.aspectRatio = page.style.aspectRatio;
          page.replaceWith(full);
          status.hidden = true;
          status.textContent = '';
        };
        full.onerror = () => {
          if (version !== previewVersion || thumb) return;
          status.textContent = 'Page unavailable. Close this preview and try again.';
        };
        full.src = btn.href;
      }
      id('tip').textContent = btn.dataset.tip || tips[Number(btn.dataset.show)];
      companion = btn === plan ? activity : plan;
      pair.hidden = !(btn === plan || btn === activity) || plan.href === activity.href;
      pair.textContent = document.body.dataset.preview === 'ready'
        ? (companion === plan ? 'See All About Me' : 'See the Aa activity →')
        : (companion === plan ? 'See the weekly plan' : 'See the matching activity →');
      dialog.scrollTop = 0;
    }
    pair.addEventListener('click', () => render(companion));
    for (const btn of document.querySelectorAll('[data-show]')) {
      if (!dialog.showModal) continue;
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openedBy = btn;
        render(btn);
        dialog.showModal();
        dialog.scrollTop = 0;
      });
    }
    id('close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      ++previewVersion;
      if (openedBy) openedBy.focus({preventScroll:true});
    });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });

    // Keep a purchase link within reach between the three in-page offers.
    const first = document.querySelector('.action .buy');
    const middle = document.querySelector('.order .buy');
    const last = document.querySelector('.closeout .buy');
    const bar = id('floating-order');
    const tall = window.matchMedia('(min-height:520px), (orientation:portrait) and (min-height:440px)');
    const refresh = () => {
      const h = window.innerHeight;
      const mid = middle.getBoundingClientRect();
      bar.hidden = !tall.matches || first.getBoundingClientRect().bottom >= 0 ||
        last.getBoundingClientRect().top < h - 50 || (mid.top < h - 50 && mid.bottom > 20);
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(refresh, {threshold:[0, 0.25, 0.5, 0.75, 1]});
      for (const section of [first, middle, last]) observer.observe(section);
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
      // Let the normal link navigate immediately, including in-app browsers.
    });
  }
})();
