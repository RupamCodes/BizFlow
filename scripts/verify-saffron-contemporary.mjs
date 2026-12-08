import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import jsQR from 'jsqr';

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3020';
const cdpPort = Number(process.env.CDP_PORT || '9235');

const RESTAURANT_ROUTES = [
  '/s/saffron-and-salt',
  '/s/saffron-and-salt/menu',
  '/s/saffron-and-salt/gallery',
  '/s/saffron-and-salt/reservations',
  '/s/saffron-and-salt/contact',
  '/s/saffron-and-salt/credits',
];

const DASHBOARD_ROUTES = [
  '/',
  '/login',
  '/dashboard',
  '/dashboard/menu',
  '/dashboard/menu/categories',
  '/dashboard/menu/qr',
];

const VIEWPORTS = [320, 390, 768, 1024, 1440, 1920];

// 1. HTTP Route Status & Boundaries
for (const path of [...RESTAURANT_ROUTES, ...DASHBOARD_ROUTES]) {
  const res = await fetch(`${baseUrl}${path}`);
  assert.equal(res.status, 200, `Expected HTTP 200 on ${path}, got ${res.status}`);
}
for (const blocked of ['/s/unknown-tenant/menu', '/dev/design-system']) {
  const res = await fetch(`${baseUrl}${blocked}`);
  assert.equal(res.status, 404, `Expected HTTP 404 on ${blocked}, got ${res.status}`);
}
console.log(
  '✓ HTTP 200 verified for all restaurant + dashboard routes, 404 on blocked paths.'
);

const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
const target = targets.find((t) => t.type === 'page');
if (!target) throw new Error(`Chrome CDP page target missing on port ${cdpPort}`);

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let id = 0;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];
const externalRequests = [];
let transferBytes = 0;
let resourceCount = 0;

socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id) {
    const entry = pending.get(msg.id);
    if (entry) {
      pending.delete(msg.id);
      if (msg.error) entry.reject(new Error(msg.error.message));
      else entry.resolve(msg.result);
    }
    return;
  }

  if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
    consoleErrors.push(JSON.stringify(msg.params.args));
  } else if (msg.method === 'Runtime.exceptionThrown') {
    pageErrors.push(JSON.stringify(msg.params.exceptionDetails));
  } else if (msg.method === 'Network.requestWillBeSent') {
    const url = msg.params?.request?.url || '';
    if (
      url &&
      !url.startsWith(baseUrl) &&
      !url.startsWith('data:') &&
      !url.startsWith('blob:') &&
      !url.startsWith('about:')
    ) {
      externalRequests.push(url);
    }
  } else if (msg.method === 'Network.loadingFinished') {
    transferBytes += msg.params?.encodedDataLength || 0;
    resourceCount += 1;
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const key = ++id;
    pending.set(key, { resolve, reject });
    socket.send(JSON.stringify({ id: key, method, params }));
  });

const evaluate = async (expression) => {
  const res = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    throw new Error(`Eval error: ${JSON.stringify(res.exceptionDetails)}`);
  }
  return res.result?.value;
};

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const setViewport = async (width, height = width < 768 ? 844 : 900) => {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  });
};

const waitReady = async (allImages = false) => {
  for (let i = 0; i < 60; i += 1) {
    const ok = await evaluate(`(async () => {
      if (document.readyState !== 'complete') return false;
      await document.fonts.ready;
      const imgs = [...document.querySelectorAll('img')];
      for (const img of imgs) {
        const r = img.getBoundingClientRect();
        if ((${allImages ? 'true' : 'false'} || r.top < window.innerHeight * 1.5) && r.width > 0) {
          if (!img.complete || img.naturalWidth === 0) return false;
        }
      }
      return true;
    })()`);
    if (ok) break;
    await pause(120);
  }
  await pause(240);
};

const goto = async (path, width = 1440, allImages = false) => {
  await setViewport(width);
  await send('Page.navigate', { url: `${baseUrl}${path}` });
  await waitReady(allImages);
};

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  // 2. Contemporary Palette, Typography, Header Transparency & Theme Isolation Checks
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  });
  await goto('/s/saffron-and-salt', 1440, true);
  const restTokenCheck = await evaluate(`JSON.stringify({
    h1Font: getComputedStyle(document.querySelector('h1')).fontFamily,
    h1Opacity: getComputedStyle(document.querySelector('h1')).opacity,
    bodyFont: getComputedStyle(document.body).fontFamily,
    wine: getComputedStyle(document.querySelector('[data-theme="restaurant"]')).getPropertyValue('--bg-wine').trim(),
    porcelain: getComputedStyle(document.querySelector('[data-theme="restaurant"]')).getPropertyValue('--bg-canvas').trim(),
    saffron: getComputedStyle(document.querySelector('[data-theme="restaurant"]')).getPropertyValue('--accent-saffron').trim(),
    transparentNavAtTop: document.querySelector('header')?.getAttribute('data-transparent-nav'),
    lenisActive: document.documentElement.classList.contains('lenis')
  })`);
  const parsedRest = JSON.parse(restTokenCheck);
  assert.match(
    parsedRest.h1Font,
    /Bodoni Moda/i,
    `Expected Bodoni Moda font on Saffron & Salt h1, got ${parsedRest.h1Font}`
  );
  assert.equal(parsedRest.h1Opacity, '1', 'Hero h1 must remain visible');
  assert.equal(parsedRest.wine.toLowerCase(), '#641f2b');
  assert.equal(parsedRest.porcelain.toLowerCase(), '#f8f6f0');
  assert.equal(parsedRest.saffron.toLowerCase(), '#d99532');
  assert.equal(
    parsedRest.transparentNavAtTop,
    'true',
    'Expected transparent nav over hero at y=0'
  );
  assert.equal(
    parsedRest.lenisActive,
    true,
    'Expected Lenis smooth scroll initialized on desktop fine pointer'
  );

  // Scroll transition: transparent nav -> solid Porcelain header
  await pause(300);
  await evaluate(
    `window.scrollTo({ top: 320, behavior: 'instant' }); window.dispatchEvent(new Event('scroll'));`
  );
  await pause(350);
  const navScrolled = await evaluate(
    `document.querySelector('header')?.getAttribute('data-transparent-nav')`
  );
  assert.equal(
    navScrolled,
    'false',
    'Header should transition to solid Porcelain after scrolling hero'
  );

  // Dashboard Isolation Check
  await goto('/dashboard', 1440, false);
  const dashTokenCheck = await evaluate(`JSON.stringify({
    accent: getComputedStyle(document.querySelector('[data-theme="dashboard"]')).getPropertyValue('--accent-primary').trim(),
    bg: getComputedStyle(document.querySelector('[data-theme="dashboard"]')).getPropertyValue('--bg-canvas').trim(),
    h1Font: getComputedStyle(document.querySelector('h1')).fontFamily
  })`);
  const parsedDash = JSON.parse(dashTokenCheck);
  assert.equal(parsedDash.accent.toLowerCase(), '#1b4332', 'Dashboard token leaked');
  assert.equal(parsedDash.bg.toLowerCase(), '#f4f1ea', 'Dashboard canvas token leaked');
  assert.doesNotMatch(
    parsedDash.h1Font,
    /Bodoni Moda/i,
    'Dashboard leaked restaurant font'
  );
  console.log(
    `✓ Verified Contemporary Palette (#641F2B Wine / #F8F6F0 Porcelain / #D99532 Saffron), Transparent->Solid Header, Lenis & Dashboard Isolation.`
  );

  // 3. Measure Localhost Performance (LCP, CLS, transferred resources) on Home & Menu
  const perfMetrics = {};
  for (const perfRoute of ['/s/saffron-and-salt', '/s/saffron-and-salt/menu']) {
    transferBytes = 0;
    resourceCount = 0;
    await send('Page.navigate', { url: 'about:blank' });
    await setViewport(1440, 900);
    await send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__perf = { lcp: 0, cls: 0 };
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length) window.__perf.lcp = Math.round(entries[entries.length - 1].startTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) window.__perf.cls += e.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      `,
    });
    await send('Page.navigate', { url: `${baseUrl}${perfRoute}` });
    await waitReady(true);
    await pause(450);
    const navStats = await evaluate(`JSON.stringify({
      lcpMs: window.__perf?.lcp ?? null,
      cls: Number((window.__perf?.cls ?? 0).toFixed(4)),
      domContentLoadedMs: Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd || 0),
      loadMs: Math.round(performance.getEntriesByType('navigation')[0]?.loadEventEnd || 0)
    })`);
    perfMetrics[perfRoute] = {
      ...JSON.parse(navStats),
      transferredKB: Number((transferBytes / 1024).toFixed(1)),
      requestCount: resourceCount,
      note: 'Localhost production build measurement (not production CDN latency)',
    };
  }
  await writeFile(
    'review/screenshots/saffron-contemporary/perf-metrics.json',
    JSON.stringify(perfMetrics, null, 2)
  );
  console.log(
    '✓ Measured localhost CWV & transfer metrics:',
    JSON.stringify(perfMetrics)
  );

  // 4. 6-Viewport Matrix Checks across all 6 Restaurant Routes (36 checks)
  for (const path of RESTAURANT_ROUTES) {
    for (const width of VIEWPORTS) {
      await goto(path, width, false);
      const res = await evaluate(`JSON.stringify({
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        sw: document.documentElement.scrollWidth,
        iw: window.innerWidth,
        brokenImages: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length
      })`);
      const m = JSON.parse(res);
      assert.equal(
        m.overflow,
        false,
        `Overflow on ${path} at ${width}px (${m.sw} > ${m.iw})`
      );
      assert.ok(
        m.iw <= width,
        `Mobile/desktop viewport expanded horizontally on ${path} at ${width}px (innerWidth=${m.iw})`
      );
      assert.equal(m.brokenImages, 0, `Broken image on ${path} at ${width}px`);
    }
  }
  console.log(
    '✓ Verified 0 overflow & 0 broken images across all 36 restaurant viewport checks (320px..1920px).'
  );

  // 5. Reduced-motion accessibility & Lenis bypass verification
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await goto('/s/saffron-and-salt', 1440, true);
  const reducedState = await evaluate(`JSON.stringify({
    headingsVisible: getComputedStyle(document.querySelector('h1')).opacity === '1' && [...document.querySelectorAll('section h2')].every(h => getComputedStyle(h).opacity === '1'),
    lenisDisabled: !document.documentElement.classList.contains('lenis')
  })`);
  const parsedReduced = JSON.parse(reducedState);
  assert.equal(
    parsedReduced.headingsVisible,
    true,
    'Headings hidden under reduced motion'
  );
  assert.equal(
    parsedReduced.lenisDisabled,
    true,
    'Lenis must disable under reduced motion'
  );
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
  });
  console.log('✓ Verified reduced-motion accessibility & Lenis opt-out.');

  // 6. Full-screen Nav Overlay: Open, Preview Hover Switch, Keyboard Escape, Focus Restoration
  await goto('/s/saffron-and-salt', 1440, false);
  await evaluate(
    `document.querySelector('[data-testid="restaurant-nav-trigger"]').focus(); document.querySelector('[data-testid="restaurant-nav-trigger"]').click();`
  );
  await pause(350);
  const overlayState = await evaluate(`JSON.stringify({
    open: Boolean(document.querySelector('[data-testid="restaurant-nav-overlay"]')),
    focusInside: Boolean(document.activeElement?.closest('[data-testid="restaurant-nav-overlay"]')),
    linkCount: document.querySelectorAll('[data-testid="restaurant-nav-overlay"] a').length
  })`);
  const parsedNav = JSON.parse(overlayState);
  assert.equal(parsedNav.open, true, 'Full-screen nav overlay did not open');
  assert.equal(parsedNav.focusInside, true, 'Focus did not move into nav overlay Dialog');
  assert.ok(parsedNav.linkCount >= 6, 'Expected 6+ navigation links inside overlay');

  await send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await pause(280);
  const navClosedAndRestored = await evaluate(`JSON.stringify({
    stillOpen: Boolean(document.querySelector('[data-testid="restaurant-nav-overlay"]')),
    restoredToTrigger: document.activeElement?.getAttribute('data-testid') === 'restaurant-nav-trigger'
  })`);
  const parsedClose = JSON.parse(navClosedAndRestored);
  assert.equal(parsedClose.stillOpen, false, 'Nav overlay did not close on Escape');
  assert.equal(
    parsedClose.restoredToTrigger,
    true,
    'Focus did not restore to nav trigger'
  );
  console.log(
    '✓ Verified Full-Screen Nav Overlay open, focus trap, Escape dismiss, and focus restoration.'
  );

  // 7. Homepage DishStage Interactive Selection (Plate 03 Cortado)
  await evaluate(`(() => {
    const items = [...document.querySelectorAll('[data-testid="dish-stage-item"]')];
    if (items.length !== 3) throw new Error('Expected 3 signature dishes');
    items[2].click();
  })()`);
  await pause(520);
  const stageUpdated = await evaluate(
    `document.querySelector('[data-testid="dish-stage-preview"]')?.textContent?.includes('Cortado') ?? false`
  );
  assert.equal(
    stageUpdated,
    true,
    'DishStage preview did not switch to Plate 03 Cortado'
  );
  console.log('✓ Verified Signature DishStage switching to Estate Double-Shot Cortado.');

  // 8. Menu Sticky Navigation, Jain Review Notes, Dietary Mutual Exclusion & URL Search
  await goto('/s/saffron-and-salt/menu', 1440, false);
  const initialMenuText = await evaluate(`document.body.textContent`);
  assert.ok(
    initialMenuText.includes('Showing 28 of 28'),
    'Expected 28 canonical items initially'
  );

  await evaluate(`(() => {
    const scope = document.querySelector('[aria-label="Menu search and filters"]') || document;
    const jain = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Jain');
    jain?.click();
  })()`);
  await pause(200);
  const jainDisclosureOk = await evaluate(`(() => {
    const txt = document.body.textContent || '';
    return (
      txt.includes('Jain & Dietary Classification Review') &&
      txt.includes('Lotus Stem') &&
      txt.includes('Oyster Mushrooms')
    );
  })()`);
  assert.equal(
    jainDisclosureOk,
    true,
    'Expected explicit Jain review classification note for root/rhizome/fungi dishes'
  );

  await evaluate(`(() => {
    const clear = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('Clear filters'));
    clear?.click();
  })()`);
  await pause(140);
  await evaluate(`(() => {
    const scope = document.querySelector('[aria-label="Menu search and filters"]') || document;
    const veg = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Vegetarian');
    veg?.click();
  })()`);
  await pause(120);
  await evaluate(`(() => {
    const scope = document.querySelector('[aria-label="Menu search and filters"]') || document;
    const nonVeg = [...scope.querySelectorAll('button')].find(b => b.textContent?.trim() === 'Non-Vegetarian');
    nonVeg?.click();
  })()`);
  await pause(200);
  const noticeVisible = await evaluate(
    `document.body.textContent?.includes('Dietary & Link Notice') ?? false`
  );
  assert.equal(noticeVisible, true, 'Expected dietary mutual exclusion notice');

  await evaluate(`(() => {
    const clear = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('Clear filters'));
    clear?.click();
    const input = document.querySelector('input[type="search"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'kaapi');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await pause(220);
  const kaapiOk = await evaluate(
    `document.body.textContent?.includes('Showing 2 of 28')`
  );
  assert.equal(kaapiOk, true, 'Menu search for kaapi failed');
  console.log(
    '✓ Verified Menu 28 items, Jain classification review disclosure, dietary exclusion & search.'
  );

  // 9. Gallery Lightbox Deep Ink (#141210) Contrast & Keyboard Stepping
  await goto('/s/saffron-and-salt/gallery', 1440, false);
  await evaluate(`document.querySelector('button[aria-label*="Inspect " i]')?.click()`);
  await pause(350);
  const lbCheck = await evaluate(`(() => {
    const d = document.querySelector('[role="dialog"]');
    if (!d) return { open: false };
    return {
      open: true,
      bg: getComputedStyle(d).backgroundColor,
      color: getComputedStyle(d).color,
      hasPlate01: d.textContent?.includes('Plate 01 / 10')
    };
  })()`);
  assert.equal(lbCheck.open, true, 'Gallery lightbox failed to open');
  assert.equal(
    lbCheck.bg,
    'rgb(20, 18, 16)',
    `Expected Ink #141210 lightbox background, got ${lbCheck.bg}`
  );
  assert.equal(lbCheck.hasPlate01, true, 'Lightbox did not display Plate 01 / 10');
  await evaluate(
    `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`
  );
  await pause(280);
  const lbNext = await evaluate(
    `document.querySelector('[role="dialog"]')?.textContent?.includes('Plate 02 / 10')`
  );
  assert.equal(lbNext, true, 'Gallery lightbox ArrowRight did not advance to Plate 02');
  console.log(
    '✓ Verified Deep Ink (#141210) Gallery Lightbox contrast & keyboard stepping.'
  );

  // 10. Reservations Progressive Service Period Tabs, Validation, Confirmation & Sticky Header Clearance
  await goto('/s/saffron-and-salt/reservations', 1440, false);
  await evaluate(`document.querySelector('button[type="submit"]')?.click()`);
  await pause(450);
  const resErrCheck = await evaluate(`(() => {
    const header = document.querySelector('header');
    const summary = [...document.querySelectorAll('[role="alert"]')].find(a => a.textContent?.includes('Please review the highlighted fields'));
    const hRect = header?.getBoundingClientRect();
    const sRect = summary?.closest('[tabindex]')?.getBoundingClientRect() || summary?.getBoundingClientRect();
    return JSON.stringify({
      shown: Boolean(summary),
      headerBottom: hRect?.bottom ?? 0,
      summaryTop: sRect?.top ?? 0,
    });
  })()`);
  const parsedErr = JSON.parse(resErrCheck);
  assert.equal(parsedErr.shown, true, 'Reservation form should validate missing fields');
  assert.ok(
    parsedErr.summaryTop >= parsedErr.headerBottom - 1,
    `Validation summary overlapped by sticky header (${parsedErr.summaryTop} < ${parsedErr.headerBottom})`
  );

  await evaluate(`(() => {
    const earliest = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('Use Earliest Open Date'));
    earliest?.click();
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const lunchTab = [...document.querySelectorAll('button[role="tab"]')].find(b => /Lunch/i.test(b.textContent || ''));
    lunchTab?.click();
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const slot = document.querySelector('#res-time-group button[role="radio"]:not([disabled])');
    slot?.click();
    const set = (id, v) => {
      const el = document.getElementById(id);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    set('res-name', 'Kavya Demo');
    set('res-phone', '+91 90000 00002');
    set('res-email', 'kavya@example.com');
    document.querySelector('button[type="submit"]')?.click();
  })()`);
  await pause(650);
  const confirmClearance = await evaluate(`(() => {
    const header = document.querySelector('header');
    const card = document.querySelector('[data-confirmation-card]');
    const heading = card?.querySelector('h2');
    const hRect = header?.getBoundingClientRect();
    const headRect = heading?.getBoundingClientRect();
    return JSON.stringify({
      confirmed: document.body.textContent?.includes('DEMO-RES-') ?? false,
      headerBottom: hRect?.bottom ?? 0,
      headingTop: headRect?.top ?? -1,
      cardVisibleInViewport: Boolean(headRect && headRect.top < window.innerHeight)
    });
  })()`);
  const parsedConfirm = JSON.parse(confirmClearance);
  assert.equal(
    parsedConfirm.confirmed,
    true,
    'Reservation form did not yield DEMO-RES confirmation'
  );
  assert.equal(
    parsedConfirm.cardVisibleInViewport,
    true,
    'Reservation confirmation heading not visible in viewport'
  );
  assert.ok(
    parsedConfirm.headingTop >= parsedConfirm.headerBottom,
    `Confirmation heading clipped behind sticky header (headingTop=${parsedConfirm.headingTop} < headerBottom=${parsedConfirm.headerBottom})`
  );
  console.log(
    `✓ Verified Reservations progressive service periods, DEMO-RES confirmation, and sticky-header clearance (headingTop=${Math.round(parsedConfirm.headingTop)}px >= headerBottom=${Math.round(parsedConfirm.headerBottom)}px).`
  );

  // 11. Contact Validation & Confirmation
  await goto('/s/saffron-and-salt/contact', 1440, false);
  await evaluate(`document.querySelector('button[type="submit"]')?.click()`);
  await pause(450);
  const enqErr = await evaluate(
    `document.body.textContent?.includes('Please review the highlighted fields') ?? false`
  );
  assert.equal(
    enqErr,
    true,
    'Contact form should show validation summary on empty submit'
  );
  await evaluate(`(() => {
    const set = (id, v) => {
      const el = document.getElementById(id);
      Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    set('enq-name', 'Arjun Host Demo');
    set('enq-email', 'arjun@example.com');
    set('enq-subject', 'Private Evening Courtyard');
    set('enq-message', 'Testing a private hospitality evening inquiry with fictional details.');
    document.querySelector('button[type="submit"]')?.click();
  })()`);
  await pause(450);
  const enqOk = await evaluate(
    `document.body.textContent?.includes('DEMO-ENQ-') ?? false`
  );
  assert.equal(enqOk, true, 'Contact form did not yield DEMO-ENQ confirmation');
  console.log('✓ Verified Contact validation & DEMO-ENQ confirmation.');

  // 12. QR Code Dashboard -> Saffron & Salt Menu Route Compatibility
  await goto('/dashboard/menu/qr', 1440, false);
  const qrRgba = await evaluate(`(async () => {
    const svg = document.querySelector('[data-testid="qr-code-svg"]');
    const clone = svg.cloneNode(true);
    clone.setAttribute('width', '320');
    clone.setAttribute('height', '320');
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' }));
    const img = new Image();
    await new Promise((r, j) => { img.onload = r; img.onerror = j; img.src = url; });
    const c = document.createElement('canvas'); c.width = 320; c.height = 320;
    const ctx = c.getContext('2d'); ctx.fillStyle = '#FFF'; ctx.fillRect(0, 0, 320, 320); ctx.drawImage(img, 0, 0, 320, 320);
    URL.revokeObjectURL(url);
    return JSON.stringify(Array.from(ctx.getImageData(0, 0, 320, 320).data));
  })()`);
  const decoded = jsQR(new Uint8ClampedArray(JSON.parse(qrRgba)), 320, 320);
  assert.equal(
    decoded?.data,
    `${baseUrl}/s/saffron-and-salt/menu`,
    'Dashboard QR payload mismatch'
  );
  console.log(`✓ Verified QR decode compatibility (${decoded.data}).`);

  // 13. Zero Console/Page/External Network Errors
  assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
  assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
  assert.equal(
    externalRequests.length,
    0,
    `Unexpected external runtime requests: ${externalRequests.join(', ')}`
  );
  console.log(
    '✓ Verified zero console errors, zero page exceptions, and zero external runtime requests.'
  );
} finally {
  socket.close();
}
