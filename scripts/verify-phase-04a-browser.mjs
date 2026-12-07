import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const CDP_PORT = Number(process.env.CDP_PORT || 9234);
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3011';
const OUT_DIR = '/Users/rupamdolui/bizflow/review/screenshots/phase-04a';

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
  await new Promise((r) => setTimeout(r, 220));
}

async function setViewport(cdp, width, height) {
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 2,
    mobile: width < 768,
  });
  await new Promise((r) => setTimeout(r, 140));
}

async function captureViewport(cdp, filename) {
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
  const targetPath = resolve(OUT_DIR, filename);
  await writeFile(targetPath, Buffer.from(data, 'base64'));
  return targetPath;
}

async function captureClip(cdp, filename, clip) {
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    clip: { ...clip, scale: 1 },
  });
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

async function checkLayout(cdp, width, height) {
  await setViewport(cdp, width, height);
  return cdp.eval(`(() => {
    const doc = document.documentElement;
    const aside = document.querySelector('aside');
    const asideRect = aside ? aside.getBoundingClientRect() : null;
    const h1 = document.querySelector('h1');
    const tableThScopes = [...document.querySelectorAll('table th')].map(th => th.getAttribute('scope'));
    const tableWrap = document.querySelector('table')?.parentElement;
    const tableClipped = tableWrap ? tableWrap.scrollWidth > tableWrap.clientWidth : false;
    return {
      width: window.innerWidth,
      scrollWidth: doc.scrollWidth,
      scrollHeight: doc.scrollHeight,
      hasHorizontalOverflow: doc.scrollWidth > window.innerWidth,
      tableClipped,
      sidebarVisible: Boolean(asideRect && asideRect.width > 0),
      h1Count: document.querySelectorAll('h1').length,
      h1Text: h1?.textContent?.trim() ?? null,
      tableThScopes,
    };
  })()`);
}

async function measurePerf(cdp) {
  return cdp.eval(`(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const resources = performance.getEntriesByType('resource');
    const totalTransferBytes = resources.reduce((acc, r) => acc + (r.transferSize || 0), 0);
    return {
      ttfbMs: nav ? Math.round(nav.responseStart - nav.requestStart) : null,
      domContentLoadedMs: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      loadEventMs: nav ? Math.round(nav.loadEventEnd) : null,
      lcpMs: window.__lcp || null,
      cls: Number((window.__cls || 0).toFixed(4)),
      resourceCount: resources.length,
      totalTransferBytes,
    };
  })()`);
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

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const wsUrl = await getPageWsUrl();
  const cdp = new CdpClient(wsUrl);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Log.enable');
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true });

  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__lcp = 0;
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) window.__lcp = Math.round(e.startTime);
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
      }).observe({ type: 'layout-shift', buffered: true });
    `,
  });

  // =========================================================================
  // 1. DASHBOARD OVERVIEW & RESPONSIVE CHECKS
  // =========================================================================
  await setViewport(cdp, 1440, 900);
  await waitForLoad(cdp, `${BASE_URL}/dashboard`);
  const overviewPerf = await measurePerf(cdp);
  const overviewChecks = await cdp.eval(`(() => {
    const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content');
    const themeRoot = document.querySelector('[data-theme="dashboard"]');
    const bodyStyle = themeRoot ? getComputedStyle(themeRoot) : null;
    const activeNav = document.querySelector('aside a[aria-current="page"]')?.textContent?.trim() ?? null;
    const viewSiteHref = [...document.querySelectorAll('header a')].find(a => a.textContent?.includes('View'))?.getAttribute('href') ?? null;
    const metricTexts = [...document.querySelectorAll('[aria-label="Operational summary metrics"] p')].map(p => p.textContent?.trim());
    const hasDemoBanner = document.body.textContent?.includes('Demonstration Workspace (Unauthenticated Preview)') ?? false;
    return {
      robots,
      hasDashboardTheme: Boolean(themeRoot),
      fontFamily: bodyStyle?.fontFamily ?? null,
      activeNav,
      viewSiteHref,
      metricTexts,
      hasDemoBanner,
      faviconHref: document.querySelector('link[rel="icon"]')?.getAttribute('href') ?? null,
    };
  })()`);

  await captureViewport(cdp, '01-dashboard-overview-desktop-1440.png');
  await captureFullPage(cdp, '02-dashboard-overview-desktop-1440-full.png', 1440);
  await captureClip(cdp, '07-dashboard-workspace-nav-detail.png', {
    x: 0,
    y: 0,
    width: 480,
    height: 460,
  });

  const viewports = [];
  for (const [w, h] of [
    [1440, 900],
    [1920, 1080],
    [1024, 768],
    [768, 1024],
    [390, 844],
    [320, 640],
  ]) {
    viewports.push(await checkLayout(cdp, w, h));
    if (w === 768) {
      await captureViewport(cdp, '05-dashboard-overview-tablet-768.png');
    }
    if (w === 390) {
      await captureViewport(cdp, '03-dashboard-overview-mobile-390.png');
      await captureFullPage(cdp, '04-dashboard-overview-mobile-390-full.png', 390);
    }
  }

  // Mobile Drawer Keyboard & Focus Restoration Verification at 390px
  await setViewport(cdp, 390, 844);
  await cdp.eval(`(() => {
    const trigger = document.querySelector('button[aria-label="Open workspace navigation"]');
    trigger.focus();
    trigger.click();
  })()`);
  await new Promise((r) => setTimeout(r, 250));
  const mobileDrawerCheck = await cdp.eval(`(() => {
    const nav = document.querySelector('nav[aria-label="Mobile workspace navigation"]');
    const links = nav ? [...nav.querySelectorAll('a')].map(a => ({ text: a.textContent?.trim(), href: a.getAttribute('href'), current: a.getAttribute('aria-current') })) : [];
    const sheetFont = nav ? getComputedStyle(nav).fontFamily : null;
    return { open: Boolean(nav), linkCount: links.length, links, sheetFont };
  })()`);
  await captureViewport(cdp, '06-dashboard-mobile-nav-open-390.png');

  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await new Promise((r) => setTimeout(r, 250));
  const mobileDrawerFocusRestored = await cdp.eval(
    `document.activeElement?.getAttribute('aria-label') === 'Open workspace navigation'`
  );

  // =========================================================================
  // 2. ALL DASHBOARD DESTINATION PAGES & ACTIVE STATES
  // =========================================================================
  await setViewport(cdp, 1440, 900);
  const subRoutes = [
    '/dashboard/menu',
    '/dashboard/reservations',
    '/dashboard/enquiries',
    '/dashboard/website',
    '/dashboard/settings',
  ];
  const subRouteChecks = [];
  for (const route of subRoutes) {
    await waitForLoad(cdp, `${BASE_URL}${route}`);
    const info = await cdp.eval(`(() => {
      const h1 = document.querySelector('h1')?.textContent?.trim() ?? null;
      const activeSidebar = document.querySelector('aside a[aria-current="page"]')?.getAttribute('href') ?? null;
      const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content');
      return {
        path: window.location.pathname,
        h1,
        activeSidebar,
        robots,
        overflowDesktop: document.documentElement.scrollWidth > window.innerWidth,
      };
    })()`);
    subRouteChecks.push(info);
    if (route === '/dashboard/menu') {
      await captureViewport(cdp, '08-dashboard-menu-preview-desktop-1440.png');
    }
  }
  const menuPreviewPerf = await (async () => {
    await waitForLoad(cdp, `${BASE_URL}/dashboard/menu`);
    return measurePerf(cdp);
  })();

  // =========================================================================
  // 3. PUBLIC RESTAURANT REGRESSIONS & THEME ISOLATION
  // =========================================================================
  await setViewport(cdp, 1440, 900);
  await waitForLoad(cdp, `${BASE_URL}/s/saffron-and-salt`);
  await cdp.eval(`(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise(r => setTimeout(r, 40));
    }
    const imgs = [...document.querySelectorAll('img')];
    await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
      setTimeout(res, 4000);
    })));
    window.scrollTo({ top: 0, behavior: 'instant' });
  })()`);
  const siteIsolation = await cdp.eval(`(() => {
    const themeEl = document.querySelector('[data-theme="restaurant"]');
    const h1 = document.querySelector('h1');
    return {
      hasRestaurantTheme: Boolean(themeEl),
      hasDashboardTheme: Boolean(document.querySelector('[data-theme="dashboard"]')),
      h1FontFamily: h1 ? getComputedStyle(h1).fontFamily : null,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      brokenImages: [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length,
      faviconHref: document.querySelector('link[rel="icon"]')?.getAttribute('href') ?? null,
    };
  })()`);

  // Menu regression check
  await waitForLoad(cdp, `${BASE_URL}/s/saffron-and-salt/menu`);
  const menuCheck = await cdp.eval(`(() => {
    const btns = [...document.querySelectorAll('button')];
    btns.find(b => b.textContent?.trim() === 'Coffee Bar')?.click();
    return {
      hasHeading: Boolean(document.querySelector('h1')),
      itemText: [...document.querySelectorAll('p')].find(p => p.textContent?.includes('Showing'))?.textContent?.trim() ?? null,
    };
  })()`);

  // Gallery lightbox regression check
  await waitForLoad(cdp, `${BASE_URL}/s/saffron-and-salt/gallery`);
  await cdp.eval(`(() => {
    const t = document.querySelector('figure button');
    t.setAttribute('data-thumb', 'first');
    t.click();
  })()`);
  await new Promise((r) => setTimeout(r, 200));
  const galleryLightboxOk = await cdp.eval(
    `Boolean(document.querySelector('[role="dialog"]'))`
  );
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  });
  await new Promise((r) => setTimeout(r, 200));
  const galleryFocusRestored = await cdp.eval(
    `document.activeElement?.getAttribute('data-thumb') === 'first'`
  );

  // Credits regression check
  await waitForLoad(cdp, `${BASE_URL}/s/saffron-and-salt/credits`);
  await cdp.eval(`(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 500) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise(r => setTimeout(r, 40));
    }
    const imgs = [...document.querySelectorAll('img')];
    await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
      setTimeout(res, 4000);
    })));
    window.scrollTo({ top: 0, behavior: 'instant' });
  })()`);
  const creditsCheck = await cdp.eval(`({
    articles: document.querySelectorAll('main article').length,
    brokenImages: [...document.querySelectorAll('img')].filter(i => !i.complete || i.naturalWidth === 0).length,
  })`);

  // Reservations & Contact form regression checks
  await waitForLoad(cdp, `${BASE_URL}/s/saffron-and-salt/reservations`);
  await cdp.eval(`(() => {
    const radio = [...document.querySelectorAll('#res-time-group [role="radio"]')].find(r => !r.hasAttribute('disabled'));
    radio?.click();
  })()`);
  await setInputValue(cdp, 'res-name', 'Ananya Demo');
  await setInputValue(cdp, 'res-phone', '+91 80 0000 0000');
  await cdp.eval(`document.querySelector('form button[type="submit"]')?.click()`);
  await new Promise((r) => setTimeout(r, 420));
  const reservationRegressionOk = await cdp.eval(
    `document.body.textContent?.includes('DEMO-RES-') ?? false`
  );

  await waitForLoad(
    cdp,
    `${BASE_URL}/s/saffron-and-salt/contact?category=private-dining`
  );
  await setInputValue(cdp, 'enq-name', 'Rohan Demo');
  await setInputValue(cdp, 'enq-email', 'guest@example.com');
  await setInputValue(cdp, 'enq-subject', 'Private dinner question');
  await setInputValue(
    cdp,
    'enq-message',
    'Checking courtyard tasting options for our evening dinner event.'
  );
  await cdp.eval(`document.querySelector('form button[type="submit"]')?.click()`);
  await new Promise((r) => setTimeout(r, 420));
  const contactRegressionOk = await cdp.eval(
    `document.body.textContent?.includes('DEMO-ENQ-') ?? false`
  );

  const consoleErrors = cdp.events
    .filter((e) => e.method === 'Log.entryAdded' && e.params?.entry?.level === 'error')
    .map((e) => e.params.entry.text);

  console.log(
    JSON.stringify(
      {
        overviewPerf,
        menuPreviewPerf,
        overviewChecks,
        viewports,
        mobileDrawerCheck,
        mobileDrawerFocusRestored,
        subRouteChecks,
        regression: {
          siteIsolation,
          menuCheck,
          galleryLightboxOk,
          galleryFocusRestored,
          creditsCheck,
          reservationRegressionOk,
          contactRegressionOk,
        },
        consoleErrors,
      },
      null,
      2
    )
  );

  cdp.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
