import type { PasskeyAnswer } from '@discord/core';

const readAnswer = (answer: PasskeyAnswer) => {
  if ('error' in answer) {
    throw new DOMException(answer.error.message, answer.error.name);
  }

  return answer.credential;
};

/**
 * Asks for a passkey or security key. Discord sends what to ask for as JSON, and wants the answer back as JSON.
 */
export const signWithSecurityKey = async (challenge: string) => {
  if (window.desktop) {
    return readAnswer(await window.desktop.passkeys.get(challenge));
  }

  const { publicKey } = JSON.parse(challenge) as { publicKey: PublicKeyCredentialRequestOptionsJSON };

  const credential = await navigator.credentials.get({
    publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(publicKey),
  });

  return JSON.stringify(credential);
};

/** Makes a new passkey, or adds a security key. */
export const createSecurityKey = async (challenge: string) => {
  if (window.desktop) {
    return readAnswer(await window.desktop.passkeys.create(challenge));
  }

  const { publicKey } = JSON.parse(challenge) as { publicKey: PublicKeyCredentialCreationOptionsJSON };

  const credential = await navigator.credentials.create({
    publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(publicKey),
  });

  return JSON.stringify(credential);
};
