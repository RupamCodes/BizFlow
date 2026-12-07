import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3016';
const outputDir =
  '/Users/rupamdolui/bizflow/review/screenshots/premium-redesign/r2-dashboard';
const cdpPort = 9235;

async function main() {
  await mkdir(outputDir, { recursive: true });
  const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
  const page = targets.find((target) => target.type === 'page');
  if (!page) throw new Error('No Chrome page target found on the local CDP port.');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener('open', resolveOpen);
    socket.addEventListener('error', rejectOpen);
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    const resolver = pending.get(message.id);
    if (resolver) {
      pending.delete(message.id);
      resolver(message.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolveResult) => {
      const nextId = ++id;
      pending.set(nextId, resolveResult);
      socket.send(JSON.stringify({ id: nextId, method, params }));
    });
  const wait = (milliseconds) =>
    new Promise((resolveWait) => setTimeout(resolveWait, milliseconds));
  async function capture(path, filename, width = 1440, height = 900, full = false) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    await send('Page.navigate', { url: `${baseUrl}${path}` });
    await wait(500);
    const params = full
      ? { format: 'png', captureBeyondViewport: true }
      : { format: 'png' };
    const image = await send('Page.captureScreenshot', params);
    await writeFile(resolve(outputDir, filename), Buffer.from(image.data, 'base64'));
  }
  await send('Page.enable');
  await capture('/dashboard', '01-overview-desktop.png');
  await capture('/dashboard', '02-overview-desktop-full.png', 1440, 900, true);
  await capture('/dashboard', '03-overview-mobile.png', 390, 844);
  await capture('/dashboard/menu', '04-menu-manager-desktop.png');
  await capture('/dashboard/menu', '05-menu-manager-mobile.png', 390, 844);
  await capture('/dashboard/menu/categories', '09-category-manager.png');
  await capture('/dashboard/menu/qr', '10-qr-studio.png');
  await send('Emulation.setEmulatedMedia', { media: 'print' });
  await capture('/dashboard/menu/qr', '11-printable-qr-signage.png');
  await send('Emulation.setEmulatedMedia', { media: '' });
  await capture('/dashboard/reservations', '12-reservations.png');
  await capture('/dashboard/enquiries', '13-enquiries.png');
  await capture('/dashboard/website', '14-website.png');
  await capture('/dashboard/settings', '15-settings.png');
  await capture('/dashboard', '16-mobile-navigation.png', 320, 740);
  socket.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
