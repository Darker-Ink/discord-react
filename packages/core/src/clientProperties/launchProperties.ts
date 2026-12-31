import type { LaunchProperties } from './types';

/**
 * The signature is a random UUID, except that Discord turns these bits on when it finds a client mod like Vencord. A
 * random UUID has some of them on by accident, so they're turned off to match a client without mods.
 * https://docs.discord.food/reference#launch-signature
 */
const CLIENT_MOD_BITS = [11n, 24n, 38n, 48n, 55n, 61n, 75n, 84n, 91n, 100n, 108n, 119n];

const CLIENT_MOD_MASK = CLIENT_MOD_BITS.reduce((mask, bit) => mask | (1n << bit), 0n);

const createLaunchSignature = () => {
  const random = BigInt(`0x${crypto.randomUUID().replaceAll('-', '')}`);
  const hex = (random & ~CLIENT_MOD_MASK).toString(16).padStart(32, '0');

  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
};

export const createLaunchProperties = (): LaunchProperties => ({
  client_launch_id: crypto.randomUUID(),
  launch_signature: createLaunchSignature(),
  client_heartbeat_session_id: crypto.randomUUID(),
});
