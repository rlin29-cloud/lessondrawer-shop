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

  // All untagged visitors see the same plan and matching letter activity.
  if (home) {
    const id = name => document.getElementById(name);
    const modes = new Map([
      ['ld_bw_sheet', ['Print in black & white.', 'They add the color.', 'Pick “the” from the Week 1 plan. Print the matching sheet, then hand over the crayons to color, dot and trace the word.']],
      ['ld_family_reprints', ['Two kids, one activity.', 'A copy for each.', 'Print “the” for each child in your household. They can color, dot or trace at their own pace.']]
    ]);
    const variant = query.get('utm_content');
    if (modes.has(variant)) {
      const [lead, promise, intro] = modes.get(variant);
      id('lead').textContent = lead;
      id('promise').textContent = promise;
      id('intro').textContent = intro;
      const reprints = variant === 'ld_family_reprints';
      document.body.dataset.preview = reprints ? 'family' : 'word';
      const word = document.querySelector('.pic.word');
      const useWord = (link, label) => {
        link.href = word.href;
        link.dataset.show = word.dataset.show;
        link.dataset.title = word.dataset.title;
        link.dataset.pageNumber = word.dataset.pageNumber;
        link.setAttribute('aria-label', 'Enlarge the sight word sheet, September page 30');
        const img = link.querySelector('img');
        const original = id('page2');
        img.srcset = original.srcset;
        img.src = original.src;
        img.alt = original.alt;
        img.width = 732;
        img.height = 948;
        link.querySelector('.sheet-label span').textContent = label;
      };
      useWord(document.querySelector('.sheet.activity'), reprints ? 'Second copy' : 'Word page');
      if (reprints) useWord(document.querySelector('.sheet.plan'), 'First copy');
    }

    const dialog = id('worksheet');
    const tips = [
      'On page 1 of the free PDF, find Aa on the plan. Print page 2 for the matching activity.',
      'Print page 2 of the free PDF. Find the acorn, say “astronaut” and “acorn” together, then trace Aa.',
      'Print page 3 of the free PDF. Read “the” together, then let your child color, dot or trace the word.',
      'Fill the circles with dots or stickers. Included in the full curriculum.',
      'Show zero fingers, then trace a zero. Included in the full curriculum.'
    ];
    let openedBy;
    for (const btn of document.querySelectorAll('[data-show]')) {
      if (!dialog.showModal) continue;
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.addEventListener('click', e => {
        if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const index = Number(btn.dataset.show);
        openedBy = btn;
        id('dtitle').textContent = btn.dataset.title;
        id('enlarged').src = btn.href;
        id('enlarged').alt = btn.querySelector('img').alt;
        id('tip').textContent = index <= 2 ? tips[index] : 'September, page ' + btn.dataset.pageNumber + '. ' + tips[index];
        id('free-dialog').hidden = index > 2;
        id('order-dialog').hidden = index <= 2;
        dialog.showModal();
        dialog.scrollTop = 0;
      });
    }
    id('close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (openedBy) openedBy.focus({preventScroll:true});
    });
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    });

    // Keep a purchase link within reach between the three in-page offers.
    const first = document.querySelector('.action');
    const middle = document.querySelector('.order');
    const last = document.querySelector('.closeout');
    const bar = id('floating-order');
    const tall = window.matchMedia('(min-height:520px)');
    const refresh = () => {
      const h = window.innerHeight;
      const mid = middle.getBoundingClientRect();
      bar.hidden = !tall.matches || first.getBoundingClientRect().bottom >= 0 ||
        last.getBoundingClientRect().top <= h || (mid.top <= h && mid.bottom >= 0);
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(refresh);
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
