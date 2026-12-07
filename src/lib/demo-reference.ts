/**
 * Generates a short ephemeral demonstration reference identifier (not persisted).
 */
export function createEphemeralDemoReference(prefix: string): string {
  const bytes = new Uint8Array(3);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
    bytes[2] = Math.floor(Math.random() * 256);
  }

  const token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `${prefix}-${token}`;
}
