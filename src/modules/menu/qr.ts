import encodeQR from 'qr';
import { resolveTenantBySlug } from '@/core/tenant/resolve-tenant';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '::1', '[::1]']);

export function isLocalOrNonPublicHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return (
    LOCAL_HOSTNAMES.has(lower) ||
    lower.endsWith('.local') ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.example')
  );
}

export interface ParsedBaseUrlResult {
  origin: string | null;
  isLocalPreview: boolean;
  wasRejected: boolean;
}

/**
 * Validates a configured public base URL, permitting strictly http: or https:
 * origins and stripping paths, credentials, and fragments to prevent open redirects.
 */
export function parseSafePublicBaseUrl(rawUrl: string | undefined): ParsedBaseUrlResult {
  const trimmed = (rawUrl ?? '').trim();
  if (trimmed.length === 0) {
    return { origin: null, isLocalPreview: true, wasRejected: false };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { origin: null, isLocalPreview: true, wasRejected: true };
    }
    if (!parsed.hostname) {
      return { origin: null, isLocalPreview: true, wasRejected: true };
    }
    return {
      origin: parsed.origin,
      isLocalPreview: isLocalOrNonPublicHostname(parsed.hostname),
      wasRejected: false,
    };
  } catch {
    return { origin: null, isLocalPreview: true, wasRejected: true };
  }
}

export interface TenantMenuQrDestination {
  businessSlug: string;
  businessName: string;
  relativeMenuPath: string;
  destinationUrl: string;
  isLocalDevelopmentUrl: boolean;
  limitationNotice?: string;
}

/**
 * Constructs a validated, tenant-scoped public menu destination for QR encoding.
 * Returns null for invalid or unknown tenant slugs.
 */
export function buildTenantMenuQrDestination(
  slug: string,
  options: {
    configuredBaseUrl?: string;
    runtimeOrigin?: string;
  } = {}
): TenantMenuQrDestination | null {
  const tenant = resolveTenantBySlug(slug);
  if (!tenant) {
    return null;
  }

  const relativeMenuPath = `/s/${tenant.slug}/menu`;
  const configured = parseSafePublicBaseUrl(
    options.configuredBaseUrl ?? process.env.NEXT_PUBLIC_APP_URL
  );
  const runtime = parseSafePublicBaseUrl(options.runtimeOrigin);

  // Prefer an explicitly configured non-local public URL; otherwise preserve safe runtime origin in dev
  let selectedOrigin: string;
  let isLocalDevelopmentUrl: boolean;

  if (configured.origin && !configured.isLocalPreview) {
    selectedOrigin = configured.origin;
    isLocalDevelopmentUrl = false;
  } else if (runtime.origin) {
    selectedOrigin = runtime.origin;
    isLocalDevelopmentUrl = runtime.isLocalPreview;
  } else if (configured.origin) {
    selectedOrigin = configured.origin;
    isLocalDevelopmentUrl = configured.isLocalPreview;
  } else {
    selectedOrigin = 'http://localhost:3000';
    isLocalDevelopmentUrl = true;
  }

  return {
    businessSlug: tenant.slug,
    businessName: tenant.name,
    relativeMenuPath,
    destinationUrl: `${selectedOrigin}${relativeMenuPath}`,
    isLocalDevelopmentUrl,
    limitationNotice: isLocalDevelopmentUrl
      ? 'This preview encodes a local development URL (localhost / local host). It validates locally, but external customer devices cannot open it until BizFlow is hosted on a reachable public HTTPS domain.'
      : undefined,
  };
}

// -----------------------------------------------------------------------------
// Pure TypeScript Deterministic SVG & Uncompressed PNG Encoder (Zero extra deps)
// -----------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    const byte = bytes[i] ?? 0;
    const tableEntry = CRC_TABLE[(crc ^ byte) & 0xff] ?? 0;
    crc = tableEntry ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let a = 1;
  let b = 0;
  const MOD = 65521;
  for (let i = 0; i < bytes.length; i += 1) {
    a = (a + (bytes[i] ?? 0)) % MOD;
    b = (b + a) % MOD;
  }
  return ((b << 16) | a) >>> 0;
}

function uint32Be(value: number): [number, number, number, number] {
  return [
    (value >>> 24) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 8) & 0xff,
    value & 0xff,
  ];
}

function buildPngChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(4 + 4 + data.length + 4);
  chunk.set(uint32Be(data.length), 0);
  chunk[4] = type.charCodeAt(0);
  chunk[5] = type.charCodeAt(1);
  chunk[6] = type.charCodeAt(2);
  chunk[7] = type.charCodeAt(3);
  chunk.set(data, 8);
  const crc = crc32(chunk.subarray(4, 8 + data.length));
  chunk.set(uint32Be(crc), 8 + data.length);
  return chunk;
}

function encodeRawQrMatrixToPngBytes(
  matrix: readonly (readonly boolean[])[],
  scale = 12
): Uint8Array {
  const modules = matrix.length;
  const width = modules * scale;
  const height = width;

  // Grayscale PNG (colorType 0, bitDepth 8): each row has 1 filter byte (0) + width bytes
  const rowStride = 1 + width;
  const rawScanlines = new Uint8Array(rowStride * height);

  for (let py = 0; py < height; py += 1) {
    const rowOffset = py * rowStride;
    rawScanlines[rowOffset] = 0; // Filter type 0 (None)
    const moduleRow = matrix[Math.floor(py / scale)];
    if (!moduleRow) continue;
    for (let px = 0; px < width; px += 1) {
      const isDark = moduleRow[Math.floor(px / scale)] ?? false;
      rawScanlines[rowOffset + 1 + px] = isDark ? 0x09 : 0xff;
    }
  }

  // Build valid zlib stream with stored (non-compressed) deflate blocks (max 65535 bytes each)
  const MAX_BLOCK = 65535;
  const blockCount = Math.ceil(rawScanlines.length / MAX_BLOCK);
  const zlibData = new Uint8Array(2 + rawScanlines.length + blockCount * 5 + 4);
  let pos = 0;
  zlibData[pos++] = 0x78; // CMF: Deflate, 32K window
  zlibData[pos++] = 0x01; // FLG: no dict, check bits

  for (let offset = 0; offset < rawScanlines.length; offset += MAX_BLOCK) {
    const slice = rawScanlines.subarray(
      offset,
      Math.min(offset + MAX_BLOCK, rawScanlines.length)
    );
    const isFinal = offset + MAX_BLOCK >= rawScanlines.length;
    zlibData[pos++] = isFinal ? 0x01 : 0x00;
    const len = slice.length;
    const nlen = ~len & 0xffff;
    zlibData[pos++] = len & 0xff;
    zlibData[pos++] = (len >>> 8) & 0xff;
    zlibData[pos++] = nlen & 0xff;
    zlibData[pos++] = (nlen >>> 8) & 0xff;
    zlibData.set(slice, pos);
    pos += slice.length;
  }

  zlibData.set(uint32Be(adler32(rawScanlines)), pos);

  const ihdr = new Uint8Array(13);
  ihdr.set(uint32Be(width), 0);
  ihdr.set(uint32Be(height), 4);
  ihdr[8] = 8; // Bit depth 8
  ihdr[9] = 0; // Grayscale
  ihdr[10] = 0; // Compression method
  ihdr[11] = 0; // Filter method
  ihdr[12] = 0; // Non-interlaced

  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdrChunk = buildPngChunk('IHDR', ihdr);
  const idatChunk = buildPngChunk('IDAT', zlibData);
  const iendChunk = buildPngChunk('IEND', new Uint8Array(0));

  const output = new Uint8Array(
    signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length
  );
  let cursor = 0;
  output.set(signature, cursor);
  cursor += signature.length;
  output.set(ihdrChunk, cursor);
  cursor += ihdrChunk.length;
  output.set(idatChunk, cursor);
  cursor += idatChunk.length;
  output.set(iendChunk, cursor);

  return output;
}

function uint8ToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export interface GeneratedMenuQrArtifacts {
  destinationUrl: string;
  moduleCount: number;
  pngPixelSize: number;
  svgPathData: string;
  svgMarkup: string;
  pngBytes: Uint8Array;
  pngDataUrl: string;
  matrix: readonly (readonly boolean[])[];
}

function buildMatrixPathData(matrix: readonly (readonly boolean[])[]): string {
  const segments: string[] = [];
  for (let y = 0; y < matrix.length; y += 1) {
    const row = matrix[y];
    if (!row) continue;
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      const startX = x;
      while (x < row.length && row[x]) {
        x += 1;
      }
      const runWidth = x - startX;
      segments.push(`M${startX},${y}h${runWidth}v1h-${runWidth}z`);
    }
  }
  return segments.join('');
}

/**
 * Generates high-contrast, quiet-zone-padded SVG and PNG QR artifacts locally
 * using the `qr` package with High ('H') error correction and a 4-module border.
 */
export function generateMenuQrArtifacts(
  destinationUrl: string,
  accessibleLabel: string
): GeneratedMenuQrArtifacts {
  const matrix = encodeQR(destinationUrl, 'raw', { ecc: 'high', border: 4 });
  const svgPathData = buildMatrixPathData(matrix);
  const moduleCount = matrix.length;
  const escapedLabel = accessibleLabel
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const svgMarkup = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${moduleCount} ${moduleCount}" width="512" height="512" shape-rendering="crispEdges" role="img" aria-label="${escapedLabel}">`,
    `  <rect width="${moduleCount}" height="${moduleCount}" fill="#FFFFFF" />`,
    `  <path d="${svgPathData}" fill="#09090B" />`,
    `</svg>`,
  ].join('\n');

  const scale = 12;
  const pngBytes = encodeRawQrMatrixToPngBytes(matrix, scale);
  const pngDataUrl = `data:image/png;base64,${uint8ToBase64(pngBytes)}`;

  return {
    destinationUrl,
    moduleCount,
    pngPixelSize: moduleCount * scale,
    svgPathData,
    svgMarkup,
    pngBytes,
    pngDataUrl,
    matrix,
  };
}
