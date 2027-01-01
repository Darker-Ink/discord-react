const CHUNK_LENGTH = 5;
const CODE_LENGTH = 30;

/**
 * What everyone in an encrypted call can compare, in chunks of five digits. Each chunk comes from five bytes of what the
 * call's members agreed on.
 */
export const getPrivacyCode = (epochAuthenticator: string) => {
  const bytes = Uint8Array.from(atob(epochAuthenticator), (char) => char.charCodeAt(0));

  if (bytes.length < CODE_LENGTH) {
    return null;
  }

  return Array.from({ length: CODE_LENGTH / CHUNK_LENGTH }, (_, index) => {
    const chunk = bytes.subarray(index * CHUNK_LENGTH, (index + 1) * CHUNK_LENGTH);

    // Five bytes fit in a number without losing anything.
    const value = chunk.reduce((sum, byte) => sum * 256 + byte, 0);

    return String(value % 10 ** CHUNK_LENGTH).padStart(CHUNK_LENGTH, '0');
  });
};
