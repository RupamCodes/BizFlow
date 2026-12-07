import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import jsQR from 'jsqr';

const CDP_PORT = Number(process.env.CDP_PORT || 9235);
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3012';
const OUT_DIR =
  process.env.OUT_DIR || '/Users/rupamdolui/bizflow/review/screenshots/phase-04b';

async function getPageWsUrl() {
  const res = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  const targets = await res.json();
  const pageTarget = targets.find((t) => t.type === 'page');
  if (!pageTarget) throw new Error('No page target found');
  return pageTarget.webSocketDebuggerUrl;
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', () => res());
      this.ws.addEventListener('error', (err) => rej(err));
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve: res, reject: rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(`${msg.error.code}: ${msg.error.message}`));
        else res(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    return new Promise((res, rej) => {
      this.pending.set(id, { resolve: res, reject: rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function waitForLoad(cdp, url) {
  await cdp.send('Page.navigate', { url });
  for (let i = 0; i < 60; i += 1) {
    const readyState = await cdp.eval('document.readyState');
    const fontsReady = await cdp.eval('document.fonts.status');
    const hasMain = await cdp.eval(`Boolean(document.querySelector('main, header'))`);
    if (readyState === 'complete' && fontsReady === 'loaded' && hasMain) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  await new Promise((r) => setTimeout(r, 250));
}

async function waitForText(cdp, expectedText, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const found = await cdp.eval(
      `document.body.textContent?.includes(${JSON.stringify(expectedText)}) ?? false`
    );
    if (found) return true;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`Timed out waiting for text: ${expectedText}`);
}

async function setViewport(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: width < 768,
  });
  await new Promise((r) => setTimeout(r, 150));
}

async function captureViewport(cdp, filename) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const targetPath = resolve(OUT_DIR, filename);
  await writeFile(targetPath, Buffer.from(data, 'base64'));
  return targetPath;
}

async function captureFullPage(cdp, filename, width) {
  const metrics = await cdp.send('Page.getLayoutMetrics');
  const fullHeight = Math.ceil(metrics.cssContentSize.height);
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height: fullHeight, scale: 1 },
  });
  const targetPath = resolve(OUT_DIR, filename);
  await writeFile(targetPath, Buffer.from(data, 'base64'));
  return targetPath;
}

async function setInputValue(cdp, id, value) {
  await cdp.eval(`(() => {
    const el = document.getElementById(${JSON.stringify(id)});
    if (!el) throw new Error('Missing element #' + ${JSON.stringify(id)});
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    nativeSetter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await new Promise((r) => setTimeout(r, 80));
}

async function realClickSelector(cdp, selector) {
  const coords = await cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const rect = el.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`);
  if (!coords) {
    throw new Error(`Missing element for realClick: ${selector}`);
  }
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: coords.x,
    y: coords.y,
  });
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: coords.x,
    y: coords.y,
    button: 'left',
    clickCount: 1,
  });
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: coords.x,
    y: coords.y,
    button: 'left',
    clickCount: 1,
  });
  await new Promise((r) => setTimeout(r, 180));
}

async function clickByText(cdp, selector, text) {
  const ok = await cdp.eval(`(() => {
    const candidates = [...document.querySelectorAll(${JSON.stringify(selector)})];
    const target = candidates.find(el => (el.textContent || '').trim().includes(${JSON.stringify(text)}));
    if (!target) return false;
    target.click();
    return true;
  })()`);
  if (!ok) {
    throw new Error(`Could not find ${selector} containing "${text}"`);
  }
  await new Promise((r) => setTimeout(r, 150));
}

async function checkLayout(cdp, width, height) {
  await setViewport(cdp, width, height);
  return cdp.eval(`(() => {
    const doc = document.documentElement;
    const tableWrap = document.querySelector('table')?.parentElement;
    const tableClipped = tableWrap ? tableWrap.scrollWidth > tableWrap.clientWidth : false;
    return {
      width: window.innerWidth,
      scrollWidth: doc.scrollWidth,
      scrollHeight: doc.scrollHeight,
      hasHorizontalOverflow: doc.scrollWidth > window.innerWidth,
      tableClipped,
      h1Count: document.querySelectorAll('h1').length,
      h1Text: document.querySelector('h1')?.textContent?.trim() ?? null,
    };
  })()`);
}

async function assertHttpRoutes() {
  const routes = [
    { path: '/dashboard', expected: 200 },
    { path: '/dashboard/menu', expected: 200 },
    { path: '/dashboard/menu/categories', expected: 200 },
    { path: '/dashboard/menu/qr', expected: 200 },
    { path: '/s/saffron-and-salt', expected: 200 },
    { path: '/s/saffron-and-salt/menu', expected: 200 },
    { path: '/s/saffron-and-salt/gallery', expected: 200 },
    { path: '/s/saffron-and-salt/reservations', expected: 200 },
    { path: '/s/saffron-and-salt/contact', expected: 200 },
    { path: '/s/unknown-tenant/menu', expected: 404 },
    { path: '/dev/design-system', expected: 404 },
  ];

  const results = {};
  for (const r of routes) {
    const res = await fetch(`${BASE_URL}${r.path}`);
    results[r.path] = res.status;
    if (res.status !== r.expected) {
      throw new Error(`Route ${r.path} returned ${res.status}, expected ${r.expected}`);
    }
  }
  return results;
}

function assertQrSvgPixels(svgAttrsAndPngBytes) {
  const { width, height, rgba } = svgAttrsAndPngBytes;
  const decoded = jsQR(new Uint8ClampedArray(rgba), width, height);
  return decoded?.data ?? null;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const httpRoutes = await assertHttpRoutes();

  const wsUrl = await getPageWsUrl();
  const cdp = new CdpClient(wsUrl);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Network.enable');
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });

  // =========================================================================
  // 1. MENU MANAGER DESKTOP & CREATE VALIDATION / CRUD WORKFLOW
  // =========================================================================
  await setViewport(cdp, 1440, 900);
  await waitForLoad(cdp, `${BASE_URL}/dashboard/menu`);

  // Scroll briefly so lazy thumbnails finish loading, then return to top
  await cdp.eval(`window.scrollTo(0, document.body.scrollHeight);`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.eval(`window.scrollTo(0, 0);`);
  await new Promise((r) => setTimeout(r, 150));

  const initialMenuMetrics = await cdp.eval(`(() => ({
    h1: document.querySelector('h1')?.textContent?.trim(),
    rows: document.querySelectorAll('table tbody tr').length,
    thScopes: [...document.querySelectorAll('table th')].map(t => t.getAttribute('scope')),
    brokenImages: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length,
    sidebarBadge: document.querySelector('aside a[href="/dashboard/menu"]')?.textContent?.trim() ?? null,
  }))()`);

  await captureViewport(cdp, '01-menu-desktop-1440.png');
  await captureFullPage(cdp, '02-menu-desktop-full.png', 1440);

  // Test responsive widths on /dashboard/menu
  const menuViewports = {};
  for (const [w, h] of [
    [320, 740],
    [390, 844],
    [768, 1024],
    [1024, 900],
    [1440, 900],
    [1920, 1080],
  ]) {
    menuViewports[w] = await checkLayout(cdp, w, h);
    if (w === 390) {
      await captureViewport(cdp, '11-menu-mobile-390.png');
    }
  }
  await setViewport(cdp, 1440, 900);

  // Open Create Sheet & trigger validation errors first
  await clickByText(cdp, 'button', 'Add Item');
  await waitForText(cdp, 'Add Menu Item');
  await clickByText(cdp, 'button[type="submit"]', 'Create Menu Item');
  await waitForText(cdp, 'Please review the highlighted menu item fields.');
  await captureViewport(cdp, '03-menu-item-validation-error.png');

  // Fill valid item and inspect before submitting
  await setInputValue(cdp, 'menu-item-name', 'Guntur Chilli Paneer');
  await setInputValue(cdp, 'menu-item-price', '445.50');
  await setInputValue(
    cdp,
    'menu-item-description',
    'Charcoal-seared cottage cheese brushed with roasted Byadgi chilli butter and curry leaf oil.'
  );
  await setInputValue(cdp, 'menu-item-allergens', 'Dairy');
  await captureViewport(cdp, '04-menu-create-sheet-filled.png');

  await clickByText(cdp, 'button[type="submit"]', 'Create Menu Item');
  await waitForText(cdp, 'Guntur Chilli Paneer');

  // Verify count bumped to 29 and ₹445.50 formatted properly
  const afterCreateCheck = await cdp.eval(`(() => ({
    rows: document.querySelectorAll('table tbody tr').length,
    sidebarBadge: document.querySelector('aside a[href="/dashboard/menu"]')?.textContent?.trim(),
    hasFormattedPrice: document.body.textContent?.includes('445.50') ?? false,
  }))()`);

  // Test Edit + Unsaved changes guard + Save
  await cdp.eval(`(() => {
    const btn = document.querySelector('button[aria-label="Edit Guntur Chilli Paneer"]');
    if (!btn) throw new Error('Missing Edit Guntur Chilli Paneer button');
    btn.click();
  })()`);
  await waitForText(cdp, 'Edit "Guntur Chilli Paneer"');
  await setInputValue(cdp, 'menu-item-price', '490');
  await clickByText(cdp, 'button', 'Cancel');
  await waitForText(cdp, 'Discard unsaved changes to this dish?');
  await clickByText(cdp, 'button', 'Keep Editing');
  await clickByText(cdp, 'button[type="submit"]', 'Save Changes');
  await waitForText(cdp, 'Saved changes to "Guntur Chilli Paneer"');

  // Toggle Availability Switch on new item
  await cdp.eval(`(() => {
    const sw = document.querySelector('button[role="switch"][aria-label*="Guntur Chilli Paneer"]');
    if (!sw) throw new Error('Missing availability switch for Guntur Chilli Paneer');
    sw.click();
  })()`);
  await waitForText(cdp, '"Guntur Chilli Paneer" marked unavailable.');

  // =========================================================================
  // 2. SPA STATE CONSISTENCY ON OVERVIEW -> MENU MANAGER -> RESET -> PUBLIC ISOLATION
  // =========================================================================
  await cdp.eval(`document.querySelector('aside a[href="/dashboard"]')?.click()`);
  await waitForText(cdp, 'Operational Overview');
  await waitForText(cdp, 'Session menu edits active in this workspace');
  await new Promise((r) => setTimeout(r, 200));

  const overviewSyncedCheck = await cdp.eval(`(() => ({
    sidebarMenuBadge: document.querySelector('aside a[href="/dashboard/menu"]')?.textContent?.trim(),
    hasSessionBanner: document.body.textContent?.includes('Session menu edits active') ?? false,
    hasUnavailableDishInBreakdown: document.body.textContent?.includes('Guntur Chilli Paneer') ?? false,
  }))()`);
  await captureViewport(cdp, '08-overview-synced-edits.png');

  // Navigate back to Menu Manager via Overview banner and delete test item (after screenshot!)
  await clickByText(cdp, 'a', 'Open Menu Manager');
  await waitForText(cdp, 'Guntur Chilli Paneer');

  // Open Delete Dialog and confirm
  await setInputValue(cdp, 'menu-manager-search', 'Guntur Chilli');
  await new Promise((r) => setTimeout(r, 150));
  const filteredRowsCount = await cdp.eval(
    `document.querySelectorAll('table tbody tr').length`
  );

  // Open more dropdown using real mouse pointer events -> Delete dish
  await realClickSelector(
    cdp,
    'button[aria-label="More actions for Guntur Chilli Paneer"]'
  );
  await waitForText(cdp, 'Delete dish');
  await clickByText(cdp, '[role="menuitem"]', 'Delete dish');
  await waitForText(cdp, 'Delete menu item?');
  await captureViewport(cdp, '05-menu-delete-dialog.png');
  await clickByText(cdp, 'button', 'Delete Item');
  await waitForText(cdp, 'Removed "Guntur Chilli Paneer" from demonstration menu.');
  await clickByText(cdp, 'button', 'Clear all filters');

  // Test Reset to Original Catalog via confirmation Dialog
  await clickByText(cdp, 'button', 'Reset to Original Catalog');
  await waitForText(cdp, 'Reset demonstration catalog?');
  await clickByText(cdp, 'button', 'Confirm Reset');
  await waitForText(cdp, 'Restored original Saffron & Salt demonstration catalog.');

  // =========================================================================
  // 3. CATEGORY MANAGER WORKFLOW (/dashboard/menu/categories)
  // =========================================================================
  await clickByText(cdp, 'a', 'Manage Categories');
  await waitForText(cdp, 'Menu Categories');
  await new Promise((r) => setTimeout(r, 200));
  await captureViewport(cdp, '06-categories-desktop-1440.png');

  const categoryViewports = {};
  for (const [w, h] of [
    [320, 740],
    [390, 844],
    [768, 1024],
    [1024, 900],
    [1440, 900],
    [1920, 1080],
  ]) {
    categoryViewports[w] = await checkLayout(cdp, w, h);
    if (w === 768) {
      await captureViewport(cdp, '12-categories-tablet-768.png');
    }
  }
  await setViewport(cdp, 1440, 900);

  // Test non-empty deletion prevention Dialog
  await cdp.eval(`(() => {
    const delBtn = document.querySelector('button[aria-label*="Delete Small Plates"]');
    if (!delBtn) throw new Error('Missing Delete Small Plates button');
    delBtn.click();
  })()`);
  await waitForText(cdp, 'while dishes remain assigned');
  await captureViewport(cdp, '07-categories-nonempty-blocked.png');
  // Escape is the accessible dialog dismissal path and avoids relying on a visual
  // button label after responsive layout assertions.
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
  });
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Escape',
    code: 'Escape',
  });
  await new Promise((r) => setTimeout(r, 150));

  // Create new empty category, reorder up, toggle visibility, then delete cleanly
  await clickByText(cdp, 'button', 'Add Category');
  await waitForText(cdp, 'Add Menu Category');
  await setInputValue(cdp, 'category-name', 'Monsoon Tiffins');
  await setInputValue(
    cdp,
    'category-description',
    'Seasonal steamed and crisp courtyard plates with filter coffee.'
  );
  await clickByText(cdp, 'button[type="submit"]', 'Create Category');
  await waitForText(cdp, 'Created category "Monsoon Tiffins".');

  await cdp.eval(
    `document.querySelector('button[aria-label="Move Monsoon Tiffins up"]')?.click()`
  );
  await waitForText(cdp, 'Moved "Monsoon Tiffins" up.');

  await cdp.eval(
    `document.querySelector('button[aria-label="Delete Monsoon Tiffins"]')?.click()`
  );
  await waitForText(cdp, 'Delete empty category "Monsoon Tiffins"?');
  await clickByText(cdp, 'button', 'Delete Empty Category');
  await waitForText(cdp, 'Deleted empty category "Monsoon Tiffins".');

  // =========================================================================
  // 4. QR GENERATOR & PRINTABLE SIGNAGE (/dashboard/menu/qr)
  // =========================================================================
  await clickByText(cdp, 'a', 'Menu QR Code');
  await waitForText(cdp, 'Menu QR Code & Table Signage');
  await new Promise((r) => setTimeout(r, 250));

  await setInputValue(cdp, 'signage-table-label', 'Table 04 · Courtyard');
  await new Promise((r) => setTimeout(r, 120));

  const qrDomChecks = await cdp.eval(`(() => {
    const urlText = document.querySelector('[data-testid="qr-destination-url"]')?.textContent?.trim();
    const svg = document.querySelector('[data-testid="qr-code-svg"]');
    const rect = svg?.querySelector('rect');
    const path = svg?.querySelector('path');
    return {
      destinationUrl: urlText,
      hasLocalLimitationBanner: document.body.textContent?.includes('Local Preview URL Encoded') ?? false,
      svgViewBox: svg?.getAttribute('viewBox'),
      svgRectFill: rect?.getAttribute('fill'),
      svgPathFill: path?.getAttribute('fill'),
      svgPathLen: path?.getAttribute('d')?.length ?? 0,
      hasBizFlowAttribution: document.body.textContent?.includes('Powered by BizFlow') ?? false,
      hasTableTag: document.querySelector('[data-testid="qr-print-signage"]')?.textContent?.includes('Table 04 · Courtyard') ?? false,
    };
  })()`);

  // Verify manual clipboard fallback when clipboard writeText is denied
  await cdp.eval(`(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Permission denied')) },
    });
  })()`);
  await clickByText(cdp, 'button', 'Copy Menu Link');
  await waitForText(cdp, 'Clipboard permission unavailable');
  const clipboardFallbackValue = await cdp.eval(
    `document.querySelector('input[aria-label="Manual menu URL copy field"]')?.value ?? null`
  );

  await captureViewport(cdp, '09-qr-desktop-1440.png');

  // Render SVG into offscreen browser canvas and decode via jsQR to confirm rendered DOM QR scannability
  const renderedCanvasData = await cdp.eval(`(async () => {
    const svg = document.querySelector('[data-testid="qr-code-svg"]');
    const xml = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const loaded = new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
    });
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    await loaded;
    const size = 480;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    return { width: size, height: size, rgba: Array.from(data) };
  })()`);
  const decodedRenderedSvgUrl = assertQrSvgPixels(renderedCanvasData);

  // Print media emulation check: sidebar & header hidden, signage visible!
  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' });
  await new Promise((r) => setTimeout(r, 200));
  const printChecks = await cdp.eval(`(() => {
    const asideRect = document.querySelector('aside')?.getBoundingClientRect();
    const headerRect = document.querySelector('header')?.getBoundingClientRect();
    const signageRect = document.querySelector('[data-testid="qr-print-signage"]')?.getBoundingClientRect();
    return {
      sidebarHiddenInPrint: !asideRect || (asideRect.width === 0 && asideRect.height === 0),
      headerHiddenInPrint: !headerRect || (headerRect.width === 0 && headerRect.height === 0),
      signageVisibleInPrint: Boolean(signageRect && signageRect.width > 200 && signageRect.height > 200),
    };
  })()`);
  await captureViewport(cdp, '10-qr-print-media.png');
  await cdp.send('Emulation.setEmulatedMedia', { media: '' });

  // QR responsive checks
  const qrViewports = {};
  for (const [w, h] of [
    [320, 740],
    [390, 844],
    [768, 1024],
    [1024, 900],
    [1440, 900],
    [1920, 1080],
  ]) {
    qrViewports[w] = await checkLayout(cdp, w, h);
    if (w === 390) {
      await captureViewport(cdp, '13-qr-mobile-390.png');
    }
  }

  // Reload persistence reset check & public /s/saffron-and-salt/menu canonical check
  await setViewport(cdp, 1440, 900);
  await waitForLoad(cdp, `${BASE_URL}/dashboard/menu`);
  const postReloadRows = await cdp.eval(
    `document.querySelectorAll('table tbody tr').length`
  );

  await waitForLoad(cdp, `${BASE_URL}/s/saffron-and-salt/menu`);
  await cdp.eval(`window.scrollTo(0, document.body.scrollHeight);`);
  await new Promise((r) => setTimeout(r, 250));
  await cdp.eval(`window.scrollTo(0, 0);`);
  await new Promise((r) => setTimeout(r, 150));

  const publicMenuCheck = await cdp.eval(`(() => ({
    h1: document.querySelector('h1')?.textContent?.trim(),
    hasMylariDosa: document.body.textContent?.includes('Mylari Butter & Coconut Set Dosa') ?? false,
    hasDeletedTestDish: document.body.textContent?.includes('Guntur Chilli Paneer') ?? false,
    brokenImages: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length,
  }))()`);

  // Check network requests for unexpected external calls & console errors
  const externalRequests = cdp.events
    .filter((e) => e.method === 'Network.requestWillBeSent')
    .map((e) => e.params.request.url)
    .filter(
      (url) =>
        !url.startsWith('http://127.0.0.1:') &&
        !url.startsWith('http://localhost:') &&
        !url.startsWith('data:') &&
        !url.startsWith('blob:')
    );

  const consoleErrors = cdp.events
    .filter((e) => e.method === 'Log.entryAdded' && e.params?.entry?.level === 'error')
    .map((e) => e.params.entry.text);

  const runtimeExceptions = cdp.events
    .filter((e) => e.method === 'Runtime.exceptionThrown')
    .map((e) => e.params?.exceptionDetails?.text ?? 'Unknown runtime exception');

  const summary = {
    httpRoutes,
    initialMenuMetrics,
    afterCreateCheck,
    filteredRowsCount,
    overviewSyncedCheck,
    postReloadRows,
    menuViewports,
    categoryViewports,
    qrDomChecks,
    clipboardFallbackValue,
    decodedRenderedSvgUrl,
    printChecks,
    qrViewports,
    publicMenuCheck,
    externalRequests,
    consoleErrors,
    runtimeExceptions,
  };

  console.log(JSON.stringify(summary, null, 2));
  cdp.close();

  // Hard assertions
  if (consoleErrors.length > 0 || runtimeExceptions.length > 0) {
    throw new Error('Console errors or runtime exceptions occurred.');
  }
  if (externalRequests.length > 0) {
    throw new Error(
      `Unexpected external network requests: ${externalRequests.join(', ')}`
    );
  }
  if (decodedRenderedSvgUrl !== qrDomChecks.destinationUrl) {
    throw new Error(
      `Decoded QR URL mismatch: ${decodedRenderedSvgUrl} !== ${qrDomChecks.destinationUrl}`
    );
  }
  if (
    !printChecks.sidebarHiddenInPrint ||
    !printChecks.headerHiddenInPrint ||
    !printChecks.signageVisibleInPrint
  ) {
    throw new Error(`Print check failed: ${JSON.stringify(printChecks)}`);
  }
  if (postReloadRows !== 28) {
    throw new Error(`Expected 28 canonical rows after reload, got ${postReloadRows}`);
  }
  if (publicMenuCheck.hasDeletedTestDish) {
    throw new Error('Public menu was unexpectedly affected by dashboard demo edits!');
  }

  for (const [route, vpMap] of Object.entries({
    menuViewports,
    categoryViewports,
    qrViewports,
  })) {
    for (const [w, vp] of Object.entries(vpMap)) {
      if (vp.hasHorizontalOverflow || vp.tableClipped) {
        throw new Error(`Layout overflow in ${route} at ${w}px: ${JSON.stringify(vp)}`);
      }
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
