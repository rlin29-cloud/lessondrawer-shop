(function () {
  if (document.getElementById('ld-a11y-widget')) return;

  const STORAGE_KEY = 'ld_a11y_prefs_v1';
  const defaultState = {
    fontScale: 100,
    grayscale: false,
    highContrast: false,
    negativeContrast: false,
    lightBg: false,
    linksUnderline: false,
    readableFont: false
  };

  let state = Object.assign({}, defaultState);
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') state = Object.assign(state, saved);
  } catch (_) {}

  const style = document.createElement('style');
  style.id = 'ld-a11y-styles';
  style.textContent = `
    #ld-a11y-widget {
      position: fixed !important;
      z-index: 9998 !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif !important;
      line-height: 1.4 !important;
      letter-spacing: normal !important;
      font-size: 14px !important;
      right: 0;
      bottom: 14px;
      transition: bottom 0.2s ease;
      filter: none !important;
    }
    #ld-a11y-widget.above-sticky { bottom: 88px; }
    @media (min-width: 1220px) {
      #ld-a11y-widget, #ld-a11y-widget.above-sticky {
        left: 0;
        right: auto;
        top: 108px;
        bottom: auto;
      }
    }

    #ld-a11y-toggle {
      width: 34px;
      height: 42px;
      border-radius: 10px 0 0 10px;
      border: 2px solid #FFFFFF !important;
      border-right: 0 !important;
      background: rgba(47, 75, 154, 0.93) !important;
      color: #FFFFFF !important;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: -3px 5px 14px rgba(18, 36, 78, 0.26);
      padding: 0;
      transition: transform 0.15s ease, background 0.15s ease;
    }
    @media (min-width: 1220px) {
      #ld-a11y-toggle {
        width: 48px;
        height: 48px;
        border-radius: 0 10px 10px 0;
        border-right: 2px solid #FFFFFF !important;
        border-left: 0 !important;
        background: #2F4B9A !important;
      }
    }
    #ld-a11y-toggle:hover, #ld-a11y-toggle:focus-visible {
      background: #213778 !important;
      outline: 3px solid #F9DC8C !important;
      outline-offset: 2px;
    }

    #ld-a11y-panel {
      position: absolute;
      right: 8px;
      bottom: 50px;
      width: 228px;
      max-width: calc(100vw - 20px);
      max-height: calc(100vh - 96px);
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      background: #FFFFFF !important;
      color: #1A1E26 !important;
      border: 2px solid #2F4B9A !important;
      border-radius: 12px;
      box-shadow: 0 16px 38px rgba(15, 28, 56, 0.28);
      padding: 12px 10px 10px;
      display: none;
    }
    #ld-a11y-widget.above-sticky #ld-a11y-panel {
      max-height: calc(100vh - 156px);
    }
    @media (min-width: 1220px) {
      #ld-a11y-panel, #ld-a11y-widget.above-sticky #ld-a11y-panel {
        top: 0;
        bottom: auto;
        left: 52px;
        right: auto;
        max-height: calc(100vh - 128px);
      }
    }
    #ld-a11y-widget.is-open #ld-a11y-panel { display: block; }

    .ld-a11y-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 6px 8px;
      margin-bottom: 6px;
      border-bottom: 1px solid #E3E7EF !important;
      background: transparent !important;
    }
    .ld-a11y-title {
      font-weight: 800;
      font-size: 15px !important;
      color: #172B4D !important;
      margin: 0;
    }
    .ld-a11y-close {
      background: transparent !important;
      border: 0 !important;
      color: #4A5568 !important;
      font-size: 20px !important;
      line-height: 1;
      cursor: pointer;
      width: 30px;
      height: 30px;
      border-radius: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none !important;
    }
    .ld-a11y-close:hover, .ld-a11y-close:focus-visible {
      background: #EDF2F7 !important;
      color: #1A202C !important;
      outline: 2px solid #2F4B9A !important;
    }

    .ld-a11y-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 3px;
    }
    .ld-a11y-btn {
      width: 100%;
      min-height: 38px;
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 7px 9px;
      border: 1px solid transparent !important;
      border-radius: 8px;
      background: transparent !important;
      color: #1F2937 !important;
      font-size: 14px !important;
      font-weight: 600;
      text-align: left;
      cursor: pointer;
      text-decoration: underline !important;
      text-underline-offset: 2px;
      transition: background 0.12s ease;
    }
    .ld-a11y-btn:hover, .ld-a11y-btn:focus-visible {
      background: #EEF2FF !important;
      color: #1E3A8A !important;
      outline: 2px solid #2F4B9A !important;
      outline-offset: -1px;
    }
    .ld-a11y-btn.is-active {
      background: #2F4B9A !important;
      color: #FFFFFF !important;
      text-decoration: none !important;
    }
    .ld-a11y-btn.is-active svg { stroke: #FFFFFF !important; }
    .ld-a11y-btn svg {
      width: 17px;
      height: 17px;
      flex-shrink: 0;
      stroke: #1F2937 !important;
      fill: none;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .ld-a11y-scale {
      margin-left: auto;
      font-size: 11.5px !important;
      font-weight: 800;
      opacity: 0.9;
      text-decoration: none !important;
    }

    /* 1. GRAYSCALE (keeps widget + fixed positioning intact) */
    html.ld-a11y-grayscale body > :not(#ld-a11y-widget) {
      filter: grayscale(100%) !important;
    }

    /* 2. HIGH CONTRAST (WCAG AAA: #000 bg, #FFF body, #FFE600 headings/links/CTAs) */
    html.ld-a11y-high-contrast,
    html.ld-a11y-high-contrast body,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget),
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) :where(*:not(img):not(video):not(svg):not(svg *)) {
      background-color: #000000 !important;
      background-image: none !important;
      color: #FFFFFF !important;
      border-color: #FFFFFF !important;
      box-shadow: none !important;
      text-shadow: none !important;
    }
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) h1,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) h2,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) h3,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) h4,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) a,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) a *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .hl-warm,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) summary {
      color: #FFE600 !important;
    }
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .sample-dl,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .fit-tab,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .tab-btn,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .tour-play-btn,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .tour-sound-btn {
      background-color: #000000 !important;
      color: #FFE600 !important;
      border: 2px solid #FFE600 !important;
    }
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .fit-tab.active,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .tab-btn.active,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .btn-cta,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .btn-buy,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .btn-pdf,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .top-dl,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .sticky-cta {
      background-color: #FFE600 !important;
      color: #000000 !important;
      border: 2px solid #FFFFFF !important;
    }
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .btn-cta *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .btn-buy *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .btn-pdf *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .top-dl *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .sticky-cta *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .fit-tab.active *,
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .tab-btn.active * {
      background-color: transparent !important;
      color: #000000 !important;
    }
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .seal-badge svg {
      stroke: #FFE600 !important;
    }
    html.ld-a11y-high-contrast body > :not(#ld-a11y-widget) .modal-backdrop {
      background-color: rgba(0, 0, 0, 0.92) !important;
    }

    /* 3. NEGATIVE CONTRAST (WCAG AAA: #000 bg, #FFFF00 text/headings, #00FFFF links/CTAs) */
    html.ld-a11y-neg-contrast,
    html.ld-a11y-neg-contrast body,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget),
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) :where(*:not(img):not(video):not(svg):not(svg *)) {
      background-color: #000000 !important;
      background-image: none !important;
      color: #FFFF00 !important;
      border-color: #FFFF00 !important;
      box-shadow: none !important;
      text-shadow: none !important;
    }
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) a,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) a *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) button,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .hl-warm,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) summary {
      color: #00FFFF !important;
    }
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .sample-dl,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .fit-tab,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .tab-btn,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .tour-play-btn,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .tour-sound-btn {
      background-color: #000000 !important;
      color: #00FFFF !important;
      border: 2px solid #00FFFF !important;
    }
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .fit-tab.active,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .tab-btn.active,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .btn-cta,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .btn-buy,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .btn-pdf,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .top-dl,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .sticky-cta {
      background-color: #00FFFF !important;
      color: #000000 !important;
      border: 2px solid #FFFF00 !important;
    }
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .btn-cta *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .btn-buy *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .btn-pdf *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .top-dl *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .sticky-cta *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .fit-tab.active *,
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .tab-btn.active * {
      background-color: transparent !important;
      color: #000000 !important;
    }
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .seal-badge svg {
      stroke: #FFFF00 !important;
    }
    html.ld-a11y-neg-contrast body > :not(#ld-a11y-widget) .modal-backdrop {
      background-color: rgba(0, 0, 0, 0.92) !important;
    }

    /* 4. LIGHT BACKGROUND (pure #FFFFFF surfaces + #111111 crisp ink, legible CTAs) */
    html.ld-a11y-light-bg,
    html.ld-a11y-light-bg body,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget),
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) :where(*:not(img):not(video):not(svg):not(svg *)) {
      background-color: #FFFFFF !important;
      background-image: none !important;
      color: #111111 !important;
      border-color: #333333 !important;
    }
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) a,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) a * {
      color: #0B4080 !important;
    }
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .btn-cta,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .btn-buy,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .btn-pdf,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .top-dl,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .sticky-cta,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .fit-tab.active,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .tab-btn.active {
      background-color: #17344C !important;
      color: #FFFFFF !important;
      border: 2px solid #17344C !important;
    }
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .btn-cta *,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .btn-buy *,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .btn-pdf *,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .top-dl *,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .sticky-cta *,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .fit-tab.active *,
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .tab-btn.active * {
      background-color: transparent !important;
      color: #FFFFFF !important;
    }
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .hl-warm {
      color: #111111 !important;
    }
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .seal-badge svg {
      stroke: #111111 !important;
    }
    html.ld-a11y-light-bg body > :not(#ld-a11y-widget) .modal-backdrop {
      background-color: rgba(0, 0, 0, 0.82) !important;
    }

    /* 5. LINKS UNDERLINE */
    html.ld-a11y-underline body > :not(#ld-a11y-widget) a,
    html.ld-a11y-underline body > :not(#ld-a11y-widget) button,
    html.ld-a11y-underline body > :not(#ld-a11y-widget) summary {
      text-decoration: underline !important;
      text-underline-offset: 3px !important;
      text-decoration-thickness: 2px !important;
    }

    /* 6. READABLE FONT */
    html.ld-a11y-readable-font body > :not(#ld-a11y-widget),
    html.ld-a11y-readable-font body > :not(#ld-a11y-widget) * {
      font-family: Arial, Helvetica, sans-serif !important;
      font-style: normal !important;
      letter-spacing: 0.015em !important;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement('aside');
  root.id = 'ld-a11y-widget';
  root.setAttribute('aria-label', 'Accessibility Tools');
  root.innerHTML = `
    <button type="button" id="ld-a11y-toggle" aria-expanded="false" aria-controls="ld-a11y-panel" aria-label="Open Accessibility Tools" title="Accessibility Tools">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <circle cx="12" cy="7.2" r="1.4" fill="#FFFFFF" stroke="none"/>
        <path d="M7.5 10.5h9"/>
        <path d="M12 10.5v4"/>
        <path d="M9.5 18l2.5-3.5 2.5 3.5"/>
      </svg>
    </button>
    <div id="ld-a11y-panel" role="region" aria-label="Accessibility Tools">
      <div class="ld-a11y-head">
        <p class="ld-a11y-title">Accessibility Tools</p>
        <button type="button" class="ld-a11y-close" id="ld-a11y-close" aria-label="Close Accessibility Tools">&times;</button>
      </div>
      <ul class="ld-a11y-list">
        <li><button type="button" class="ld-a11y-btn" data-action="inc"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M11 8v6M8 11h6"/></svg><span>Increase Text</span><span class="ld-a11y-scale" id="ldA11yScaleInc"></span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="dec"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35M8 11h6"/></svg><span>Decrease Text</span><span class="ld-a11y-scale" id="ldA11yScaleDec"></span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="grayscale"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="4" height="16"/><rect x="10" y="4" width="4" height="16"/><rect x="17" y="4" width="4" height="16"/></svg><span>Grayscale</span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="highContrast"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/></svg><span>High Contrast</span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="negativeContrast"><svg viewBox="0 0 24 24"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Negative Contrast</span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="lightBg"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg><span>Light Background</span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="linksUnderline"><svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg><span>Links Underline</span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="readableFont"><svg viewBox="0 0 24 24"><path d="M4 20L12 4l8 16M7 14h10"/></svg><span>Readable Font</span></button></li>
        <li><button type="button" class="ld-a11y-btn" data-action="reset"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Reset</span></button></li>
      </ul>
    </div>
  `;
  document.body.appendChild(root);

  const toggleBtn = document.getElementById('ld-a11y-toggle');
  const closeBtn = document.getElementById('ld-a11y-close');
  const scaleIncBadge = document.getElementById('ldA11yScaleInc');
  const scaleDecBadge = document.getElementById('ldA11yScaleDec');
  const docEl = document.documentElement;

  // True element-level text scaler so explicit px sizes (h1, buttons, cards, FAQs) ACTUALLY scale on every browser!
  const SCALABLE_SEL = 'h1, h2, h3, h4, p, li, a, button, summary, strong, small, figcaption, .founder-kicker, .note-sign, .hero-start-pill, .b-title, .b-desc, .b-count, .cmp-cost, .drive-native-row, .drive-native-head, .fit-result, .ce-title, .top-ribbon, .proof-txt, .tour-sound-eyebrow, .bundle-receipt-bar, .page-label, .sticky-meta';
  let cachedNodes = null;

  function applyTextScale(scalePct) {
    if (!cachedNodes) {
      cachedNodes = Array.from(document.querySelectorAll(SCALABLE_SEL))
        .filter(el => !el.closest('#ld-a11y-widget') && !el.closest('svg'));
    }
    if (scalePct === 100) {
      cachedNodes.forEach(el => {
        if (el.dataset.ldOrigFs) {
          el.style.removeProperty('font-size');
          delete el.dataset.ldOrigFs;
        }
      });
      return;
    }
    // Capture unscaled computed font-sizes first before mutating DOM
    cachedNodes.forEach(el => {
      if (!el.dataset.ldOrigFs) {
        const fs = parseFloat(window.getComputedStyle(el).fontSize);
        if (fs && fs > 0) el.dataset.ldOrigFs = String(fs);
      }
    });
    const factor = scalePct / 100;
    cachedNodes.forEach(el => {
      const orig = parseFloat(el.dataset.ldOrigFs || '0');
      if (orig > 0) {
        el.style.setProperty('font-size', (orig * factor).toFixed(2) + 'px', 'important');
      }
    });
  }

  function applyState() {
    applyTextScale(state.fontScale);
    docEl.classList.toggle('ld-a11y-grayscale', !!state.grayscale);
    docEl.classList.toggle('ld-a11y-high-contrast', !!state.highContrast);
    docEl.classList.toggle('ld-a11y-neg-contrast', !!state.negativeContrast);
    docEl.classList.toggle('ld-a11y-light-bg', !!state.lightBg);
    docEl.classList.toggle('ld-a11y-underline', !!state.linksUnderline);
    docEl.classList.toggle('ld-a11y-readable-font', !!state.readableFont);

    if (scaleIncBadge) scaleIncBadge.textContent = state.fontScale > 100 ? state.fontScale + '%' : '';
    if (scaleDecBadge) scaleDecBadge.textContent = state.fontScale < 100 ? state.fontScale + '%' : '';
    root.querySelectorAll('.ld-a11y-btn').forEach(btn => {
      const a = btn.dataset.action;
      const active =
        (a === 'inc' && state.fontScale > 100) ||
        (a === 'dec' && state.fontScale < 100) ||
        (a in state && typeof state[a] === 'boolean' && state[a]);
      btn.classList.toggle('is-active', !!active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function setOpen(open) {
    root.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggleBtn.setAttribute('aria-label', open ? 'Close Accessibility Tools' : 'Open Accessibility Tools');
  }

  toggleBtn.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(!root.classList.contains('is-open'));
  });
  closeBtn.addEventListener('click', () => { setOpen(false); toggleBtn.focus(); });
  document.addEventListener('click', e => {
    if (root.classList.contains('is-open') && !root.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.classList.contains('is-open')) {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  root.querySelectorAll('.ld-a11y-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      if (action === 'inc') {
        state.fontScale = Math.min(130, state.fontScale + 10);
      } else if (action === 'dec') {
        state.fontScale = Math.max(80, state.fontScale - 10);
      } else if (action === 'highContrast') {
        const next = !state.highContrast;
        state.highContrast = next;
        if (next) { state.negativeContrast = false; state.lightBg = false; }
      } else if (action === 'negativeContrast') {
        const next = !state.negativeContrast;
        state.negativeContrast = next;
        if (next) { state.highContrast = false; state.lightBg = false; }
      } else if (action === 'lightBg') {
        const next = !state.lightBg;
        state.lightBg = next;
        if (next) { state.highContrast = false; state.negativeContrast = false; }
      } else if (action === 'reset') {
        state = Object.assign({}, defaultState);
      } else if (action in state) {
        state[action] = !state[action];
      }
      applyState();
    });
  });

  // Automatically lift above the mobile sticky CTA bar when visible so it NEVER overlaps!
  const sticky = document.getElementById('mobileSticky');
  if (sticky) {
    const syncSticky = () => root.classList.toggle('above-sticky', sticky.classList.contains('visible'));
    syncSticky();
    new MutationObserver(syncSticky).observe(sticky, { attributes: true, attributeFilter: ['class'] });
  }

  applyState();
})();
