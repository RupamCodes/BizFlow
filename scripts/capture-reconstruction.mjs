import { mkdir, writeFile } from 'node:fs/promises';

const phase = process.env.CAPTURE_PHASE || 'before';
if (!['before', 'after'].includes(phase)) {
  throw new Error('Invalid CAPTURE_PHASE: must be before or after');
}

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3020';
const cdpPort = Number(process.env.CDP_PORT || '9235');

const routes = {
  platform: ['/'],
  authentication: ['/login'],
  dashboard: [
    '/dashboard',
    '/dashboard/menu',
    '/dashboard/menu/categories',
    '/dashboard/menu/qr',
    '/dashboard/reservations',
    '/dashboard/enquiries',
    '/dashboard/website',
    '/dashboard/settings',
  ],
  restaurant: [
    '/s/saffron-and-salt',
    '/s/saffron-and-salt/menu',
    '/s/saffron-and-salt/gallery',
    '/s/saffron-and-salt/reservations',
    '/s/saffron-and-salt/contact',
    '/s/saffron-and-salt/credits',
  ],
};

const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
const target = targets.find((t) => t.type === 'page');
if (!target) throw new Error(`Open isolated Chrome on port ${cdpPort} first`);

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

const results = [];

try {
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });

  for (const [group, paths] of Object.entries(routes)) {
    const dir = `review/screenshots/complete-reconstruction/${group}/${phase}`;
    await mkdir(dir, { recursive: true });

    for (const path of paths) {
      for (const width of [390, 1440]) {
        const height = width < 768 ? 844 : 900;
        await send('Emulation.setDeviceMetricsOverride', {
          width,
          height,
          deviceScaleFactor: 1,
          mobile: width < 768,
        });
        await send('Page.navigate', { url: `${baseUrl}${path}` });

        // Wait for document ready, fonts loaded, and images decoded
        const waitAllImages =
          width === 1440 && ['/', '/dashboard', '/s/saffron-and-salt'].includes(path);
        for (let attempt = 0; attempt < 60; attempt += 1) {
          const ready = await evaluate(`(async () => {
            if (document.readyState !== 'complete') return false;
            await document.fonts.ready;
            const imgs = [...document.querySelectorAll('img')];
            for (const img of imgs) {
              const rect = img.getBoundingClientRect();
              if ((${waitAllImages ? 'true' : 'false'} || rect.top < window.innerHeight * 1.5) && rect.width > 0) {
                if (!img.complete || img.naturalWidth === 0) return false;
              }
            }
            return true;
          })()`);
          if (ready) break;
          await pause(150);
        }

        await pause(450);

        const metrics = await evaluate(`JSON.stringify({
          title: document.title,
          h1: document.querySelector('h1')?.textContent?.trim() ?? null,
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          brokenImages: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0).length
        })`);

        const name = path.replaceAll('/', '-').replace(/^-/, '') || 'home';
        const viewportShot = await send('Page.captureScreenshot', { format: 'png' });
        await writeFile(
          `${dir}/${name}-${width}.png`,
          Buffer.from(viewportShot.data, 'base64')
        );

        // Also capture full-page for flagship pages on desktop
        if (width === 1440 && ['/', '/dashboard', '/s/saffron-and-salt'].includes(path)) {
          const layout = await send('Page.getLayoutMetrics');
          const fullHeight = Math.min(8000, Math.ceil(layout.cssContentSize.height));
          const fullShot = await send('Page.captureScreenshot', {
            format: 'png',
            captureBeyondViewport: true,
            clip: { x: 0, y: 0, width, height: fullHeight, scale: 1 },
          });
          await writeFile(
            `${dir}/${name}-${width}-full.png`,
            Buffer.from(fullShot.data, 'base64')
          );
        }

        results.push({ path, width, ...JSON.parse(metrics) });
      }
    }
  }

  await writeFile(
    `review/screenshots/complete-reconstruction/${phase}-checks.json`,
    JSON.stringify(results, null, 2)
  );
  console.log(`Captured ${results.length} route/viewport images for phase=${phase}`);
} finally {
  socket.close();
}
