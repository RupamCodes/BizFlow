import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const baseUrl = process.env.BASE_URL || 'http://127.0.0.1:3017';
const outputDir =
  '/Users/rupamdolui/bizflow/review/screenshots/premium-redesign/r3-restaurant';
const cdpPort = Number(process.env.CDP_PORT || '9235');
const restaurant = '/s/saffron-and-salt';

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
  const evaluate = async (expression) =>
    (
      await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true,
      })
    ).result?.value;
  const setInput = (selector, value) =>
    evaluate(
      `(() => { const input = document.querySelector(${JSON.stringify(selector)}); if (!input) throw new Error('Missing ' + ${JSON.stringify(selector)}); const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(input, ${JSON.stringify(value)}); input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); })()`
    );
  const click = (selector) =>
    evaluate(`document.querySelector(${JSON.stringify(selector)})?.click()`);
  async function visit(path, width = 1440, height = 900) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    await send('Page.navigate', { url: `${baseUrl}${path}` });
    await wait(1600);
  }
  async function snap(filename, full = false) {
    const image = await send(
      'Page.captureScreenshot',
      full ? { format: 'png', captureBeyondViewport: true } : { format: 'png' }
    );
    await writeFile(resolve(outputDir, filename), Buffer.from(image.data, 'base64'));
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await visit(restaurant);
  await snap('01-homepage-desktop.png');
  await snap('02-homepage-desktop-full.png', true);
  await visit(restaurant, 390, 844);
  await snap('03-homepage-mobile.png');
  await snap('04-homepage-mobile-full.png', true);
  await visit(`${restaurant}/menu`);
  await snap('05-menu-desktop.png');
  await setInput('#menu-search', 'mango');
  await wait(250);
  await snap('07-menu-filtered-state.png');
  await visit(`${restaurant}/menu`, 390, 844);
  await snap('06-menu-mobile.png');
  await visit(`${restaurant}/gallery`);
  await snap('08-gallery-desktop.png');
  await click('button[aria-label^="Inspect"]');
  await wait(250);
  await snap('10-gallery-lightbox.png');
  await visit(`${restaurant}/gallery`, 390, 844);
  await snap('09-gallery-mobile.png');
  await visit(`${restaurant}/reservations`);
  await snap('11-reservations-desktop.png');
  await setInput('#res-name', 'Devika Menon');
  await setInput('#res-phone', '+91 8000000000');
  await click('[role="radio"]:not([disabled])');
  await click('button[type="submit"]');
  await wait(600);
  await snap('13-reservation-confirmation.png');
  await visit(`${restaurant}/reservations`, 390, 844);
  await snap('12-reservations-mobile.png');
  await visit(`${restaurant}/contact`);
  await snap('14-contact-desktop.png');
  await visit(`${restaurant}/contact`, 390, 844);
  await snap('15-contact-mobile.png');
  await visit(`${restaurant}/credits`);
  await snap('16-credits-desktop.png');
  await visit(restaurant, 390, 844);
  await click('button[aria-label="Open restaurant navigation"]');
  await wait(200);
  await snap('17-mobile-navigation.png');
  socket.close();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
