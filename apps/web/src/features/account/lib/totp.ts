const BASE32 = 'abcdefghijklmnopqrstuvwxyz234567';
const SECRET_BYTES = 20;

/** A new secret for an authenticator app, in groups of four letters so it can be typed over. */
export const createTotpSecret = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(SECRET_BYTES));
  const bits = [...bytes].map((byte) => byte.toString(2).padStart(8, '0')).join('');
  const letters = bits.match(/.{5}/g)!.map((group) => BASE32[parseInt(group, 2)]);

  return letters.join('').match(/.{4}/g)!.join(' ');
};

/** The secret as Discord and the apps want it. */
export const normalizeTotpSecret = (secret: string) => secret.replace(/\s/g, '').toUpperCase();

/** What authenticator apps read from the QR code. */
export const getTotpUrl = (account: string, secret: string) => {
  return `otpauth://totp/Discord:${encodeURIComponent(account)}?secret=${normalizeTotpSecret(secret)}&issuer=Discord`;
};
