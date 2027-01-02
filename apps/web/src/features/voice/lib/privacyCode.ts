const CHUNK_LENGTH = 5;
const CODE_LENGTH = 30;

/** Something that people read to each other, in chunks of five digits. Each chunk comes from five bytes. */
export const getReadableCode = (bytes: Uint8Array, length: number) => {
  if (bytes.length < length) {
    return null;
  }

  return Array.from({ length: length / CHUNK_LENGTH }, (_, index) => {
    const chunk = bytes.subarray(index * CHUNK_LENGTH, (index + 1) * CHUNK_LENGTH);

    // Five bytes fit in a number without losing anything.
    const value = chunk.reduce((sum, byte) => sum * 256 + byte, 0);

    return String(value % 10 ** CHUNK_LENGTH).padStart(CHUNK_LENGTH, '0');
  });
};

export const fromBase64 = (text: string) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** What everyone in an encrypted call can compare. It comes from what the call's members agreed on. */
export const getPrivacyCode = (epochAuthenticator: string) => {
  return getReadableCode(fromBase64(epochAuthenticator), CODE_LENGTH);
};
