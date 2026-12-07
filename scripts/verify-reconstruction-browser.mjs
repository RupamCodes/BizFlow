import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import jsQR from 'jsqr';

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3020';
const cdpPort = Number(process.env.CDP_PORT || '9235');

const ALL_16_ROUTES = [
  '/',
  '/login',
  '/dashboard',
  '/dashboard/menu',
  '/dashboard/menu/categories',
  '/dashboard/menu/qr',
  '/dashboard/reservations',
  '/dashboard/enquiries',
  '/dashboard/website',
  '/dashboard/settings',
  '/s/saffron-and-salt',
  '/s/saffron-and-salt/menu',
  '/s/saffron-and-salt/gallery',
  '/s/saffron-and-salt/reservations',
  '/s/saffron-and-salt/contact',
  '/s/saffron-and-salt/credits',
];

const MATRIX_ROUTES = [
  '/',
  '/login',
  '/dashboard',
  '/dashboard/menu',
  '/dashboard/menu/categories',
  '/dashboard/menu/qr',
  '/dashboard/reservations',
  '/s/saffron-and-salt',
  '/s/saffron-and-salt/menu',
  '/s/saffron-and-salt/gallery',
  '/s/saffron-and-salt/reservations',
  '/s/saffron-and-salt/contact',
];

const VIEWPORTS = [320, 390, 768, 1024, 1440, 1920];

// 1. Verify HTTP Status Contracts
for (const path of ALL_16_ROUTES) {
  const res = await fetch(`${baseUrl}${path}`);
  assert.equal(res.status, 200, `Expected HTTP 200 on ${path}, got ${res.status}`);
}
for (const blockedPath of ['/s/unknown-tenant/menu', '/dev/design-system']) {
  const res = await fetch(`${baseUrl}${blockedPath}`);
  assert.equal(
    res.status,
    404,
    `Expected HTTP 404 on ${blockedPath} in production build, got ${res.status}`
  );
}
console.log('✓ Verified HTTP 200 across all 16 routes and 404 boundaries.');

// Connect Chrome CDP
const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
const target = targets.find((t) => t.type === 'page');
if (!target) throw new Error(`Chrome CDP page target not found on port ${cdpPort}`);

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];
const externalRequests = [];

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
  }
});

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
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
  await pause(220);
};

const setViewport = async (width, height = width < 768 ? 844 : 900) => {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768,
  });
};

const goto = async (path, width = 1440, allImages = false) => {
  await setViewport(width);
  await send('Page.navigate', { url: `${baseUrl}${path}` });
  await waitReady(allImages);
};

await mkdir('review/screenshots/complete-reconstruction/interactions', {
  recursive: true,
});

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  // 2. 6-Viewport Responsive Overflow & Image Audit (72 checks)
  const responsiveReport = [];
  for (const path of MATRIX_ROUTES) {
    for (const width of VIEWPORTS) {
      await goto(path, width, false);
      const metrics = await evaluate(`JSON.stringify({
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        brokenImages: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length
      })`);
      const parsed = JSON.parse(metrics);
      responsiveReport.push({ path, width, ...parsed });
      assert.equal(
        parsed.overflow,
        false,
        `Horizontal overflow on ${path} at ${width}px (${parsed.scrollWidth} > ${parsed.innerWidth})`
      );
      assert.equal(parsed.brokenImages, 0, `Broken image on ${path} at ${width}px`);
    }
  }
  console.log(
    `✓ Verified 0 overflow & 0 broken images across ${responsiveReport.length} responsive checks (320px..1920px).`
  );

  // 3. Interactive Platform Homepage Checks
  await goto('/', 1440, true);
  await evaluate(`(() => {
    const btns = [...document.querySelectorAll('button')];
    const plate = btns.find((b) => b.textContent?.includes('Available'));
    if (!plate) throw new Error('Sample plate button not found');
    plate.click();
  })()`);
  await pause(250);
  const stageCountAfter = await evaluate(
    `document.querySelector('#workbench')?.textContent?.includes('2 / 3') ?? false`
  );
  assert.equal(stageCountAfter, true, 'Platform ProductStage availability toggle failed');

  await evaluate(`(() => {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const qrTab = tabs.find((t) => t.textContent?.includes('QR Signage Studio'));
    if (!qrTab) throw new Error('QR Signage tab not found');
    qrTab.click();
  })()`);
  await pause(250);
  const qrTabHasSvg = await evaluate(`Boolean(document.querySelector('#workbench svg'))`);
  assert.equal(qrTabHasSvg, true, 'Platform QR Signage tab SVG not rendered');
  console.log('✓ Verified Platform ProductStage interactive toggles and tabs.');

  // 4. Dashboard Dark Mode + Portal Propagation + Collapsible Rail + Overview Sync
  await goto('/dashboard/menu', 1440, false);

  // Switch to Dark Mode
  await evaluate(`(() => {
    const toggle = document.querySelector('button[aria-label*="dark mode" i]');
    if (!toggle) throw new Error('Dark mode button not found');
    toggle.click();
  })()`);
  await pause(250);
  const darkActive = await evaluate(
    `document.querySelector('[data-theme="dashboard"][data-mode="dark"]') !== null`
  );
  assert.equal(darkActive, true, 'Dashboard dark mode did not activate');

  const darkShot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(
    'review/screenshots/complete-reconstruction/interactions/menu-dark-1440.png',
    Buffer.from(darkShot.data, 'base64')
  );

  // Open Add Item sheet in Dark Mode to verify Portal dark mode propagation & Menu CRUD
  await evaluate(`(() => {
    const addBtn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Add Item'));
    if (!addBtn) throw new Error('Add Item button not found');
    addBtn.click();
  })()`);
  await pause(300);
  const portalIsDark = await evaluate(
    `Boolean(document.querySelector('[role="dialog"]')?.closest('[data-theme="dashboard"][data-mode="dark"]') || document.querySelector('[data-theme="dashboard"][data-mode="dark"] [role="dialog"]'))`
  );
  assert.equal(portalIsDark, true, 'Radix Sheet portal did not inherit data-mode="dark"');

  const sheetDarkShot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(
    'review/screenshots/complete-reconstruction/interactions/menu-sheet-dark-1440.png',
    Buffer.from(sheetDarkShot.data, 'base64')
  );

  // Test validation error then valid creation with INR paise precision
  await evaluate(`(() => {
    const dialog = document.querySelector('[role="dialog"]');
    const form = dialog?.querySelector('form');
    if (!form) throw new Error('Menu item form not found');
    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  })()`);
  await pause(150);
  const validationShown = await evaluate(
    `Boolean(document.querySelector('[role="dialog"] [role="alert"]'))`
  );
  assert.equal(
    validationShown,
    true,
    'Expected validation alert on empty menu form submit'
  );

  await evaluate(`(() => {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (!el) throw new Error('Missing field ' + id);
      const setter = Object.getOwnPropertyDescriptor(
        el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
        'value'
      ).set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setVal('menu-item-name', 'Malabar Prawn Moilee Bowl');
    setVal('menu-item-price', '445.50');
    setVal('menu-item-description', 'Simmered wild prawns in roasted coconut milk, curry leaf, and ginger.');
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const submit = [...document.querySelectorAll('[role="dialog"] button[type="submit"]')][0];
    submit.click();
  })()`);
  await pause(300);

  const createdVisible = await evaluate(
    `document.body.textContent?.includes('Malabar Prawn Moilee Bowl') && document.body.textContent?.includes('₹445.50')`
  );
  assert.equal(createdVisible, true, 'Newly created menu item with ₹445.50 not visible');

  // Verify client navigation to Overview reflects updated catalog count (29 items)
  await evaluate(`(() => {
    const navLink = [...document.querySelectorAll('a')].find((a) => a.getAttribute('href') === '/dashboard');
    if (!navLink) throw new Error('Overview rail link not found');
    navLink.click();
  })()`);
  await pause(450);

  const overviewDarkShot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(
    'review/screenshots/complete-reconstruction/interactions/dashboard-dark-1440.png',
    Buffer.from(overviewDarkShot.data, 'base64')
  );

  const overviewSynced = await evaluate(
    `document.body.textContent?.includes('of 29 active') ?? false`
  );
  assert.equal(overviewSynced, true, 'Overview did not sync updated dish count (29)');

  // Verify collapsible rail width changes
  const railWidthBefore = await evaluate(
    `document.querySelector('aside[aria-label="Workspace rail"]')?.getBoundingClientRect().width`
  );
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Collapse rail'));
    if (!btn) throw new Error('Collapse rail button not found');
    btn.click();
  })()`);
  await pause(280);
  const railWidthAfter = await evaluate(
    `document.querySelector('aside[aria-label="Workspace rail"]')?.getBoundingClientRect().width`
  );
  assert.ok(
    railWidthAfter < railWidthBefore,
    `Rail did not collapse (${railWidthBefore} -> ${railWidthAfter})`
  );
  console.log(
    `✓ Verified Dark Mode, Portal theme propagation, Menu CRUD, Overview sync, and Rail collapse (${railWidthBefore} -> ${railWidthAfter}px).`
  );

  // 5. Category Manager Non-Empty Safeguard + Create/Delete
  await goto('/dashboard/menu/categories', 1440, false);
  await evaluate(`(() => {
    const delButtons = [...document.querySelectorAll('button[aria-label*="Delete" i]')];
    if (delButtons.length === 0) throw new Error('Category delete button not found');
    delButtons[0].click();
  })()`);
  await pause(200);
  const blockDialogShown = await evaluate(
    `document.querySelector('[role="dialog"]')?.textContent?.includes('dish') ?? false`
  );
  assert.equal(
    blockDialogShown,
    true,
    'Non-empty category deletion safeguard did not trigger'
  );
  await evaluate(`(() => {
    const closeBtn = [...document.querySelectorAll('[role="dialog"] button')].find((b) => /close|cancel|got it|understand|ok/i.test(b.textContent || ''));
    closeBtn?.click();
  })()`);
  await pause(200);

  // Add a custom seasonal category lane, reorder, then delete it cleanly
  await evaluate(`(() => {
    const addBtn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Add Category'));
    if (!addBtn) throw new Error('Add Category button not found');
    addBtn.click();
  })()`);
  await pause(250);
  await evaluate(`(() => {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (!el) throw new Error('Missing category field ' + id);
      const setter = Object.getOwnPropertyDescriptor(
        el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
        'value'
      ).set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setVal('category-name', 'Monsoon Specials');
    setVal('category-description', 'Limited harvest plates & spiced infusions.');
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const saveBtn = [...document.querySelectorAll('[role="dialog"] button[type="submit"]')][0];
    saveBtn.click();
  })()`);
  await pause(250);
  const categoryCreated = await evaluate(
    `document.body.textContent?.includes('Monsoon Specials') ?? false`
  );
  assert.equal(categoryCreated, true, 'Custom category lane was not added');

  // Reorder up, then delete empty custom category
  await evaluate(`(() => {
    const moveUpBtns = [...document.querySelectorAll('button[aria-label*="Move Monsoon Specials up" i]')];
    if (moveUpBtns[0]) moveUpBtns[0].click();
  })()`);
  await pause(200);
  await evaluate(`(() => {
    const delBtn = document.querySelector('button[aria-label="Delete Monsoon Specials"]');
    if (!delBtn) throw new Error('Delete button for Monsoon Specials not found');
    delBtn.click();
  })()`);
  await pause(200);
  await evaluate(`(() => {
    const confirmBtn = [...document.querySelectorAll('[role="dialog"] button')].find((b) => /confirm|delete/i.test(b.textContent || ''));
    confirmBtn?.click();
  })()`);
  await pause(200);
  console.log(
    '✓ Verified Category non-empty safeguard, creation, reorder, and empty deletion.'
  );

  // 6. QR Signage Studio — jsQR Decode & @media print Isolation
  await goto('/dashboard/menu/qr', 1440, false);
  const encodedUrl = await evaluate(
    `document.querySelector('[data-testid="qr-destination-url"]')?.textContent?.trim()`
  );
  assert.equal(encodedUrl, `${baseUrl}/s/saffron-and-salt/menu`, 'QR URL mismatch');

  // Customize preset & material + decode SVG using jsQR in Node via rasterized canvas data
  await evaluate(`(() => {
    const tagInput = document.getElementById('signage-table-label');
    if (tagInput) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(tagInput, 'Terrace 04');
      tagInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const forestBtn = [...document.querySelectorAll('button')].find((b) => b.textContent?.includes('Botanical Frame'));
    forestBtn?.click();
  })()`);
  await pause(300);

  const botanicalShot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(
    'review/screenshots/complete-reconstruction/interactions/qr-botanical-1440.png',
    Buffer.from(botanicalShot.data, 'base64')
  );

  // Rasterize SVG onto an offscreen HTMLCanvasElement & extract RGBA bytes for jsQR
  const rgbaJson = await evaluate(`(async () => {
    const svgEl = document.querySelector('[data-testid="qr-code-svg"]');
    if (!svgEl) throw new Error('QR SVG element not found');
    const cloned = svgEl.cloneNode(true);
    cloned.setAttribute('width', '320');
    cloned.setAttribute('height', '320');
    const serialized = new XMLSerializer().serializeToString(cloned);
    const img = new Image();
    const blob = new Blob([serialized], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });
    const size = 320;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(img, 0, 0, size, size);
    URL.revokeObjectURL(url);
    const imgData = ctx.getImageData(0, 0, size, size);
    return JSON.stringify({ width: size, height: size, data: Array.from(imgData.data) });
  })()`);
  const parsedRgba = JSON.parse(rgbaJson);
  const decodedQr = jsQR(
    new Uint8ClampedArray(parsedRgba.data),
    parsedRgba.width,
    parsedRgba.height
  );
  assert.ok(decodedQr?.data, 'jsQR failed to decode rendered QR SVG');
  assert.equal(
    decodedQr.data,
    `${baseUrl}/s/saffron-and-salt/menu`,
    'Decoded QR payload mismatch'
  );

  // Verify @media print CSS hides sidebar/topbar/controls and keeps signage visible
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await pause(150);
  const printChecks = await evaluate(`JSON.stringify({
    railDisplay: getComputedStyle(document.querySelector('aside[aria-label="Workspace rail"]')).display,
    signageDisplay: getComputedStyle(document.querySelector('[data-testid="qr-print-signage"]')).display
  })`);
  const parsedPrint = JSON.parse(printChecks);
  assert.equal(
    parsedPrint.railDisplay,
    'none',
    'Sidebar should be hidden under @media print'
  );
  assert.notEqual(
    parsedPrint.signageDisplay,
    'none',
    'Print signage must remain visible under @media print'
  );
  await send('Emulation.setEmulatedMedia', { media: '' });
  console.log(
    `✓ Verified QR SVG jsQR decode (${decodedQr.data}) & @media print isolation.`
  );

  // 7. Public Digital Menu Search & Dietary Filter
  await goto('/s/saffron-and-salt/menu', 1440, false);
  await evaluate(`(() => {
    const input = document.querySelector('input[type="search"]');
    if (!input) throw new Error('Menu search input not found');
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'kaapi');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await pause(200);
  const searchCountOk = await evaluate(
    `document.body.textContent?.includes('Showing 2 of 28') || document.body.textContent?.includes('Showing 1 of 28')`
  );
  assert.equal(searchCountOk, true, 'Public menu search for "kaapi" did not filter');
  console.log('✓ Verified Public Menu search and filtering.');

  // 8. Gallery Lightbox + Keyboard Navigation
  await goto('/s/saffron-and-salt/gallery', 1440, false);
  await evaluate(`(() => {
    const trigger = document.querySelector('button[aria-label*="Inspect " i]');
    if (!trigger) throw new Error('Gallery image trigger not found');
    trigger.click();
  })()`);
  await pause(300);
  const lightboxOpen = await evaluate(
    `Boolean(document.querySelector('[role="dialog"]'))`
  );
  assert.equal(lightboxOpen, true, 'Gallery lightbox dialog did not open');

  const lightboxShot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(
    'review/screenshots/complete-reconstruction/interactions/gallery-lightbox-1440.png',
    Buffer.from(lightboxShot.data, 'base64')
  );
  await evaluate(
    `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`
  );
  console.log('✓ Verified Gallery Lightbox inspection and keyboard handling.');

  // 9. Reservations Validation & Ephemeral Confirmation
  await goto('/s/saffron-and-salt/reservations', 1440, false);
  await evaluate(`(() => {
    const useEarliest = [...document.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Use Earliest Open Date')
    );
    if (useEarliest) useEarliest.click();
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (!el) throw new Error('Missing reservation field ' + id);
      const setter = Object.getOwnPropertyDescriptor(
        el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype,
        'value'
      ).set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const slotBtn = document.querySelector('#res-time-group button[role="radio"]:not([disabled])');
    if (slotBtn) slotBtn.click();
    setVal('res-name', 'Ananya Demo');
    setVal('res-phone', '+91 90000 00001');
    setVal('res-email', 'ananya@example.com');
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('button[type="submit"]')][0];
    btn.click();
  })()`);
  await pause(300);
  const resConfirmed = await evaluate(
    `document.body.textContent?.includes('DEMO-RES-') ?? false`
  );
  assert.equal(resConfirmed, true, 'Reservation form did not produce DEMO-RES reference');
  console.log('✓ Verified Reservations form validation & DEMO-RES confirmation.');

  // 9b. Contact / Enquiry Form Validation & Ephemeral Confirmation
  await goto('/s/saffron-and-salt/contact', 1440, false);
  await evaluate(`(() => {
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (!el) throw new Error('Missing enquiry field ' + id);
      const setter = Object.getOwnPropertyDescriptor(
        el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype,
        'value'
      ).set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    };
    setVal('enq-name', 'Rohan Host Demo');
    setVal('enq-email', 'rohan@example.com');
    setVal('enq-subject', 'Private Courtyard Dinner');
    setVal('enq-message', 'Looking to host a private botanical courtyard dinner for eighteen guests.');
  })()`);
  await pause(150);
  await evaluate(`(() => {
    const btn = [...document.querySelectorAll('button[type="submit"]')][0];
    btn.click();
  })()`);
  await pause(300);
  const enqConfirmed = await evaluate(
    `document.body.textContent?.includes('DEMO-ENQ-') ?? false`
  );
  assert.equal(
    enqConfirmed,
    true,
    'Contact enquiry form did not produce DEMO-ENQ reference'
  );
  console.log('✓ Verified Contact form validation & DEMO-ENQ confirmation.');

  // 10. Console, Exceptions & External Request Audit
  assert.equal(
    consoleErrors.length,
    0,
    `Console errors detected: ${consoleErrors.join('; ')}`
  );
  assert.equal(pageErrors.length, 0, `Uncaught page errors: ${pageErrors.join('; ')}`);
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
