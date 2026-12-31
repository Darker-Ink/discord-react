/** More arguments than this at once can overflow the stack. */
const CHUNK = 0x8000;

export const toBase64 = (bytes: Uint8Array) => {
  let binary = '';

  for (let start = 0; start < bytes.length; start += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(start, start + CHUNK));
  }

  return btoa(binary);
};

export const fromBase64 = (text: string) => Uint8Array.from(atob(text), (character) => character.charCodeAt(0));

/** Base64 that can be in an address. */
export const toBase64Url = (bytes: Uint8Array) => {
  return toBase64(bytes).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
};

export const toBase64Json = (value: unknown) => toBase64(new TextEncoder().encode(JSON.stringify(value)));
