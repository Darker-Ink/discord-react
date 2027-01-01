/**
 * Asks the browser for a passkey and returns it as JSON. Browsers only have them for the site they were made on, so this
 * throws everywhere but on discord.com.
 */
export const getPasskey = async (challenge: string) => {
  const { publicKey, ...options } = JSON.parse(challenge) as CredentialRequestOptions & {
    publicKey: PublicKeyCredentialRequestOptionsJSON;
  };

  const passkey = await navigator.credentials.get({
    ...options,
    publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(publicKey),
  });

  return JSON.stringify(passkey);
};
