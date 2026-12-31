import { parseInstance } from './parseInstance';
import type { Instance } from './types';

/** Reads the instance file a server publishes. The origin becomes the instance's id. */
export const fetchInstance = async (origin: string): Promise<Instance> => {
  if (!URL.canParse(origin)) throw new Error(`"${origin}" is not a valid address`);
  const id = new URL(origin).origin;
  const response = await fetch(`${id}/.well-known/discord-instance`).catch((cause: unknown) => {
    throw new Error(`Could not reach ${id}`, { cause });
  });
  if (!response.ok) throw new Error(`${id} has no instance file (HTTP ${response.status})`);
  try {
    return parseInstance(id, await response.json());
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`The instance file of ${id} is not valid: ${reason}`, { cause });
  }
};
