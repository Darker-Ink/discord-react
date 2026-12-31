/**
 * Asks for a passkey or security key. Discord sends what to ask for as JSON, and wants the answer back as JSON.
 */
export const signWithSecurityKey = async (challenge: string) => {
  const { publicKey } = JSON.parse(challenge) as { publicKey: PublicKeyCredentialRequestOptionsJSON };

  const credential = await navigator.credentials.get({
    publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(publicKey),
  });

  return JSON.stringify(credential);
};

/** Makes a new passkey, or adds a security key. */
export const createSecurityKey = async (challenge: string) => {
  const { publicKey } = JSON.parse(challenge) as { publicKey: PublicKeyCredentialCreationOptionsJSON };

  const credential = await navigator.credentials.create({
    publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(publicKey),
  });

  return JSON.stringify(credential);
};
