// UTF-8 safe base64 helpers (btoa/atob only support Latin1)
export function safeBtoa(str) {
  const bytes = new TextEncoder().encode(String(str));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

export function safeAtob(b64) {
  const bin = atob(b64);
  try {
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return bin; // legacy Latin1 data
  }
}
