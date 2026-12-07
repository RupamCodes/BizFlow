import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const phase = process.env.CAPTURE_PHASE || 'before';
if (!['before', 'after', 'compare'].includes(phase)) {
  throw new Error('CAPTURE_PHASE must be before | after | compare');
}

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3020';
const cdpPort = Number(process.env.CDP_PORT || '9235');

const ROOT_OUT = 'review/screenshots/designer-restaurant';
const BEFORE_DIR = `${ROOT_OUT}/before`;
const AFTER_DIR = `${ROOT_OUT}/after`;
const COMPARE_DIR = `${ROOT_OUT}/comparisons`;
const MOTION_DIR = `${ROOT_OUT}/motion-sequences`;

const ROUTES = [
  { name: 'home', path: '/s/saffron-and-salt', fullDesktop: true },
  { name: 'menu', path: '/s/saffron-and-salt/menu', fullDesktop: true },
  { name: 'gallery', path: '/s/saffron-and-salt/gallery', fullDesktop: true },
  { name: 'reservations', path: '/s/saffron-and-salt/reservations', fullDesktop: true },
  { name: 'contact', path: '/s/saffron-and-salt/contact', fullDesktop: true },
  { name: 'credits', path: '/s/saffron-and-salt/credits', fullDesktop: true },
];

const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
const target = targets.find((t) => t.type === 'page');
if (!target) throw new Error(`Chrome CDP page target not found on port ${cdpPort}`);

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener('open', resolve, { once: true });
  socket.addEventListener('error', reject, { once: true });
});

let id = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const msg = JSON.parse(event.data);
  const entry = pending.get(msg.id);
  if (entry) {
    pending.delete(msg.id);
    if (msg.error) entry.reject(new Error(msg.error.message));
    else entry.resolve(msg.result);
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
    throw new Error(`Runtime eval error: ${JSON.stringify(res.exceptionDetails)}`);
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
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const ready = await evaluate(`(async () => {
      if (document.readyState !== 'complete') return false;
      await document.fonts.ready;
      const imgs = [...document.querySelectorAll('img')];
      for (const img of imgs) {
        const rect = img.getBoundingClientRect();
        if ((${allImages ? 'true' : 'false'} || rect.top < window.innerHeight * 1.5) && rect.width > 0) {
          if (!img.complete || img.naturalWidth === 0) return false;
        }
      }
      return true;
    })()`);
    if (ready) break;
    await pause(120);
  }
  await pause(300);
};

const shotToFile = async (filePath, fullPage = false) => {
  if (!fullPage) {
    const res = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(filePath, Buffer.from(res.data, 'base64'));
    return;
  }
  const metrics = await send('Page.getLayoutMetrics');
  const width = Math.ceil(metrics.cssLayoutViewport.clientWidth);
  const height = Math.min(9000, Math.ceil(metrics.cssContentSize.height));
  const res = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height, scale: 1 },
  });
  await writeFile(filePath, Buffer.from(res.data, 'base64'));
};

try {
  await send('Page.enable');
  await send('Runtime.enable');

  if (phase === 'before' || phase === 'after') {
    const outDir = phase === 'before' ? BEFORE_DIR : AFTER_DIR;
    await mkdir(outDir, { recursive: true });
    await mkdir(MOTION_DIR, { recursive: true });

    await send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
    });

    const summary = [];
    for (const route of ROUTES) {
      for (const width of [390, 1440]) {
        await setViewport(width);
        await send('Page.navigate', { url: `${baseUrl}${route.path}` });
        await waitReady(width === 1440 && route.fullDesktop);

        await shotToFile(`${outDir}/${route.name}-${width}.png`, false);
        if (width === 1440 && route.fullDesktop) {
          await shotToFile(`${outDir}/${route.name}-${width}-full.png`, true);
        }

        const metrics = await evaluate(`JSON.stringify({
          title: document.title,
          h1: document.querySelector('h1')?.textContent?.trim() ?? null,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          brokenImages: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length
        })`);
        summary.push({ route: route.name, width, ...JSON.parse(metrics) });
      }
    }

    if (phase === 'after') {
      // 1) Timed motion sequence on Homepage Hero Arrival (no reduced motion)
      await send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }],
      });
      await setViewport(1440, 900);
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt` });
      for (let f = 1; f <= 5; f += 1) {
        await pause(260);
        await shotToFile(`${MOTION_DIR}/hero-arrival-frame-0${f}.png`, false);
      }
      await waitReady(true);

      // 2) Full-screen Navigation Overlay Sequence + open capture
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt` });
      await waitReady(false);
      await evaluate(`(() => {
        const trigger = document.querySelector('[data-testid="restaurant-nav-trigger"]') ||
          [...document.querySelectorAll('button')].find((b) => /menu|index|explore|open navigation/i.test(b.getAttribute('aria-label') || b.textContent || ''));
        if (!trigger) throw new Error('Nav overlay trigger not found');
        trigger.click();
      })()`);
      for (let f = 1; f <= 4; f += 1) {
        await pause(160);
        await shotToFile(`${MOTION_DIR}/nav-overlay-frame-0${f}.png`, false);
      }
      await shotToFile(`${AFTER_DIR}/state-nav-overlay-1440.png`, false);

      // Mobile nav overlay capture
      await setViewport(390, 844);
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt` });
      await waitReady(false);
      await evaluate(`(() => {
        const trigger = document.querySelector('[data-testid="restaurant-nav-trigger"]') ||
          [...document.querySelectorAll('button')].find((b) => /menu|index|explore|open navigation/i.test(b.getAttribute('aria-label') || b.textContent || ''));
        trigger?.click();
      })()`);
      await pause(550);
      await shotToFile(`${AFTER_DIR}/state-nav-overlay-390.png`, false);

      // 3) Signature Dish Switch Sequence
      await setViewport(1440, 900);
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt` });
      await waitReady(true);
      await evaluate(`(() => {
        const sec = document.getElementById('signature-dishes');
        if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`);
      await pause(300);
      await shotToFile(`${MOTION_DIR}/dish-stage-01.png`, false);
      await evaluate(`(() => {
        const btns = [...document.querySelectorAll('[data-testid="dish-stage-item"]')];
        if (btns[1]) btns[1].click();
      })()`);
      await pause(220);
      await shotToFile(`${MOTION_DIR}/dish-stage-02.png`, false);
      await pause(480);
      await shotToFile(`${AFTER_DIR}/state-dish-selected-1440.png`, false);

      // 4) Scrolled Chapter 04 Atmosphere check
      await evaluate(`(() => {
        const sec = document.getElementById('experience');
        if (sec) sec.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`);
      await pause(450);
      await shotToFile(`${AFTER_DIR}/state-atmosphere-scroll-1440.png`, false);

      // 5) Menu Sticky Scrolled + Filtered
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt/menu` });
      await waitReady(false);
      await evaluate(`window.scrollTo(0, 520)`);
      await pause(250);
      await shotToFile(`${AFTER_DIR}/state-menu-sticky-1440.png`, false);
      await evaluate(`(() => {
        window.scrollTo(0, 0);
        const search = document.querySelector('input[type="search"]');
        if (search) {
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(search, 'kaapi');
          search.dispatchEvent(new Event('input', { bubbles: true }));
          search.dispatchEvent(new Event('change', { bubbles: true }));
        }
      })()`);
      await pause(350);
      await shotToFile(`${AFTER_DIR}/state-menu-filtered-1440.png`, false);

      // 6) Gallery Lightbox open + Next transition frame
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt/gallery` });
      await waitReady(false);
      await evaluate(
        `document.querySelector('button[aria-label*="Inspect " i]')?.click()`
      );
      await pause(420);
      await shotToFile(`${AFTER_DIR}/state-gallery-lightbox-1440.png`, false);
      await shotToFile(`${MOTION_DIR}/lightbox-frame-01.png`, false);
      await evaluate(
        `window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`
      );
      await pause(350);
      await shotToFile(`${MOTION_DIR}/lightbox-frame-02.png`, false);

      // 7) Reservations selected time slot + confirmation
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt/reservations` });
      await waitReady(false);
      await evaluate(`(() => {
        const earliest = [...document.querySelectorAll('button')].find((b) =>
          b.textContent?.includes('Use Earliest Open Date')
        );
        earliest?.click();
      })()`);
      await pause(150);
      await evaluate(`(() => {
        const slot = document.querySelector('#res-time-group button[role="radio"]:not([disabled])');
        slot?.click();
        document.getElementById('res-time-group')?.scrollIntoView({ behavior: 'instant', block: 'center' });
      })()`);
      await pause(250);
      await shotToFile(`${AFTER_DIR}/state-reservation-selection-1440.png`, false);
      await evaluate(`(() => {
        const setVal = (id, val) => {
          const el = document.getElementById(id);
          if (!el) return;
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, val);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        };
        setVal('res-name', 'Ananya Rao (Demo)');
        setVal('res-phone', '+91 90000 00001');
        setVal('res-email', 'ananya@example.com');
        document.querySelector('button[type="submit"]')?.click();
      })()`);
      await pause(380);
      await shotToFile(`${AFTER_DIR}/state-reservation-confirmed-1440.png`, false);

      // 8) Contact validation state
      await send('Page.navigate', { url: `${baseUrl}/s/saffron-and-salt/contact` });
      await waitReady(false);
      await evaluate(`document.querySelector('button[type="submit"]')?.click()`);
      await pause(300);
      await shotToFile(`${AFTER_DIR}/state-contact-validation-1440.png`, false);
    }

    await writeFile(`${ROOT_OUT}/${phase}-checks.json`, JSON.stringify(summary, null, 2));
    console.log(
      `Captured ${summary.length} base images + state shots for phase=${phase}`
    );
  } else if (phase === 'compare') {
    await mkdir(COMPARE_DIR, { recursive: true });
    await send('Page.navigate', { url: 'about:blank' });
    await setViewport(1600, 1000);

    const beforeFiles = (await readdir(BEFORE_DIR)).filter((f) => f.endsWith('.png'));
    const afterFiles = new Set(await readdir(AFTER_DIR));

    let count = 0;
    for (const file of beforeFiles) {
      if (!afterFiles.has(file)) continue;
      const beforeB64 = (await readFile(join(BEFORE_DIR, file))).toString('base64');
      const afterB64 = (await readFile(join(AFTER_DIR, file))).toString('base64');

      const mergedB64 = await evaluate(`(async () => {
        const load = (src) => new Promise((res, rej) => {
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = rej;
          i.src = 'data:image/png;base64,' + src;
        });
        const [imgA, imgB] = await Promise.all([load(${JSON.stringify(beforeB64)}), load(${JSON.stringify(afterB64)})]);
        const pad = 32;
        const header = 54;
        const gap = 24;
        const wA = Math.min(900, imgA.width);
        const scaleA = wA / imgA.width;
        const hA = Math.round(imgA.height * scaleA);
        const wB = Math.min(900, imgB.width);
        const scaleB = wB / imgB.width;
        const hB = Math.round(imgB.height * scaleB);
        const canvas = document.createElement('canvas');
        canvas.width = pad * 2 + wA + gap + wB;
        canvas.height = pad + header + Math.max(hA, hB) + pad;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#190F12';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#C3A272';
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.fillText('BEFORE (5f64dda) · ' + ${JSON.stringify(file)}, pad, pad + 24);
        ctx.fillText('AFTER (Luxury Designer Saffron & Salt) · ' + ${JSON.stringify(file)}, pad + wA + gap, pad + 24);
        ctx.drawImage(imgA, pad, pad + header, wA, hA);
        ctx.drawImage(imgB, pad + wA + gap, pad + header, wB, hB);
        return canvas.toDataURL('image/png').split(',')[1];
      })()`);

      await writeFile(join(COMPARE_DIR, `cmp-${file}`), Buffer.from(mergedB64, 'base64'));
      count += 1;
    }
    console.log(`Generated ${count} side-by-side comparisons in ${COMPARE_DIR}`);
  }
} finally {
  socket.close();
}
