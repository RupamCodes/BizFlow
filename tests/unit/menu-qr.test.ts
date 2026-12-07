import { inflateSync } from 'node:zlib';
import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import {
  buildTenantMenuQrDestination,
  generateMenuQrArtifacts,
  parseSafePublicBaseUrl,
} from '@/modules/menu/qr';

/**
 * Decodes our generated uncompressed/deflated 8-bit grayscale PNG bytes into raw RGBA pixels
 * so jsQR can verify the exported PNG artifact independently from the generation code.
 */
function decodeGrayscalePngToRgba(pngBytes: Uint8Array): {
  width: number;
  height: number;
  rgba: Uint8ClampedArray;
} {
  // Verify 8-byte PNG signature
  expect(Array.from(pngBytes.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);

  const view = new DataView(pngBytes.buffer, pngBytes.byteOffset, pngBytes.byteLength);
  let offset = 8;
  let width = 0;
  let height = 0;
  const idatChunks: Uint8Array[] = [];

  while (offset < pngBytes.length) {
    const length = view.getUint32(offset, false);
    const type = String.fromCharCode(
      pngBytes[offset + 4] ?? 0,
      pngBytes[offset + 5] ?? 0,
      pngBytes[offset + 6] ?? 0,
      pngBytes[offset + 7] ?? 0
    );
    const data = pngBytes.subarray(offset + 8, offset + 8 + length);

    if (type === 'IHDR') {
      const ihdrView = new DataView(data.buffer, data.byteOffset, data.byteLength);
      width = ihdrView.getUint32(0, false);
      height = ihdrView.getUint32(4, false);
    } else if (type === 'IDAT') {
      idatChunks.push(data);
    } else if (type === 'IEND') {
      break;
    }

    offset += 12 + length;
  }

  const totalIdatLength = idatChunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const combinedZlib = new Uint8Array(totalIdatLength);
  let cursor = 0;
  for (const chunk of idatChunks) {
    combinedZlib.set(chunk, cursor);
    cursor += chunk.length;
  }

  const rawScanlines = inflateSync(combinedZlib);
  const rgba = new Uint8ClampedArray(width * height * 4);
  const rowStride = 1 + width;

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * rowStride;
    for (let x = 0; x < width; x += 1) {
      const lum = rawScanlines[rowStart + 1 + x] ?? 255;
      const dst = (y * width + x) * 4;
      rgba[dst] = lum;
      rgba[dst + 1] = lum;
      rgba[dst + 2] = lum;
      rgba[dst + 3] = 255;
    }
  }

  return { width, height, rgba };
}

describe('QR destination URL construction & protocol safety', () => {
  it('accepts strictly http: or https: origins and strips fragments/paths/unsafe schemes', () => {
    expect(parseSafePublicBaseUrl('https://app.bizflow.in/sub/path?x=1#frag')).toEqual({
      origin: 'https://app.bizflow.in',
      isLocalPreview: false,
      wasRejected: false,
    });
    expect(parseSafePublicBaseUrl('http://localhost:3000/anything')).toEqual({
      origin: 'http://localhost:3000',
      isLocalPreview: true,
      wasRejected: false,
    });
    expect(parseSafePublicBaseUrl('javascript:alert(1)')).toEqual({
      origin: null,
      isLocalPreview: true,
      wasRejected: true,
    });
    expect(parseSafePublicBaseUrl('data:text/html,<script>')).toEqual({
      origin: null,
      isLocalPreview: true,
      wasRejected: true,
    });
    expect(parseSafePublicBaseUrl('/relative/only')).toEqual({
      origin: null,
      isLocalPreview: true,
      wasRejected: true,
    });
  });

  it('builds tenant-scoped menu URLs with accurate localhost warnings vs public HTTPS domains', () => {
    expect(buildTenantMenuQrDestination('unknown-business')).toBeNull();

    const localDest = buildTenantMenuQrDestination('saffron-and-salt', {
      configuredBaseUrl: 'http://localhost:3000',
      runtimeOrigin: 'http://localhost:3012',
    });
    expect(localDest).not.toBeNull();
    expect(localDest?.destinationUrl).toBe(
      'http://localhost:3012/s/saffron-and-salt/menu'
    );
    expect(localDest?.isLocalDevelopmentUrl).toBe(true);
    expect(localDest?.limitationNotice).toBeDefined();

    const publicDest = buildTenantMenuQrDestination('saffron-and-salt', {
      configuredBaseUrl: 'https://menu.saffronandsalt.in',
      runtimeOrigin: 'http://localhost:3000',
    });
    expect(publicDest?.destinationUrl).toBe(
      'https://menu.saffronandsalt.in/s/saffron-and-salt/menu'
    );
    expect(publicDest?.isLocalDevelopmentUrl).toBe(false);
    expect(publicDest?.limitationNotice).toBeUndefined();
  });
});

describe('independent local QR code PNG and SVG artifact verification', () => {
  it.each([
    'http://localhost:3000/s/saffron-and-salt/menu',
    'https://menu.saffronandsalt.in/s/saffron-and-salt/menu',
  ])(
    'encodes %s into scannable high-contrast SVG and PNG artifacts decoded independently by jsQR',
    (targetUrl) => {
      const artifacts = generateMenuQrArtifacts(
        targetUrl,
        'Saffron & Salt Digital Menu QR'
      );

      // SVG structure & contrast verification
      expect(artifacts.svgMarkup).toContain('<svg ');
      expect(artifacts.svgMarkup).toContain('shape-rendering="crispEdges"');
      expect(artifacts.svgMarkup).toContain('fill="#FFFFFF"');
      expect(artifacts.svgMarkup).toContain('fill="#09090B"');
      expect(artifacts.svgMarkup).toContain(
        `aria-label="Saffron &amp; Salt Digital Menu QR"`
      );
      expect(artifacts.svgMarkup.toLowerCase()).not.toContain('<script');

      // PNG data URL and independent binary PNG pixel decoding via jsQR
      expect(artifacts.pngDataUrl.startsWith('data:image/png;base64,')).toBe(true);
      const { width, height, rgba } = decodeGrayscalePngToRgba(artifacts.pngBytes);
      expect(width).toBe(artifacts.pngPixelSize);
      expect(height).toBe(artifacts.pngPixelSize);

      const decoded = jsQR(rgba, width, height);
      expect(decoded).not.toBeNull();
      expect(decoded?.data).toBe(targetUrl);
    }
  );
});
