import type { EncryptionSession } from '@discord/core';
import type { Dave } from './loadDave';
import type { Keys } from './messages';
import type { TransientKeys } from './wasm/libdave';

interface SessionOptions {
  version: number;
  groupId: string;
  userId: string;
}

/** What someone is known by to the others in a call. It's the same for each of their calls until the page is closed. */
const identities = new Map<string, TransientKeys>();

const getIdentity = (dave: Dave, userId: string) => {
  const identity = identities.get(userId) ?? new dave.TransientKeys();

  identities.set(userId, identity);

  return identity;
};

/** Someone's place in the group of everyone in a call, in Discord's library. */
export const createSession = (dave: Dave, { version, groupId, userId }: SessionOptions): EncryptionSession => {
  const session = new dave.Session('', '', (source: string, reason: string) => {
    console.warn(`The encryption of the call failed in ${source}: ${reason}`);
  });

  let recognized = new Set<string>();

  /** Nobody else can be added to the group. */
  const recognize = (userIds: string[]) => {
    const next = new Set(userIds);

    for (const id of recognized) {
      if (!next.has(id)) {
        session.RemoveRecognizedUser(id);
      }
    }

    next.forEach((id) => session.AddRecognizedUser(id));
    recognized = next;
  };

  const identity = getIdentity(dave, userId).GetTransientPrivateKey(version);

  session.Init(version, BigInt(groupId), userId, identity);
  identity?.delete();

  return {
    setVersion: (next) => session.SetProtocolVersion(next),
    getKeyPackage: () => new Uint8Array(session.GetMarshalledKeyPackage()),
    setExternalSender: (data) => session.SetExternalSender(data),

    processProposals: (data, userIds) => {
      recognize(userIds);

      const answer = session.ProcessProposals(data);

      return answer && new Uint8Array(answer);
    },

    processCommit: (data) => {
      const { ignored, rosterUpdate } = session.ProcessCommit(data);

      if (ignored) {
        return 'ignored';
      }

      return rosterUpdate ? 'applied' : 'failed';
    },

    processWelcome: (data, userIds) => {
      recognize(userIds);

      return session.ProcessWelcome(data) ? 'applied' : 'failed';
    },

    getKeys: (id): Keys => ({ ratchet: session.GetKeyRatchet(id) }),
    getEpochAuthenticator: () => new Uint8Array(session.GetLastEpochAuthenticator()),
    destroy: () => session.delete(),
  };
};
