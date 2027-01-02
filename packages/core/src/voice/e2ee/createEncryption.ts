import { VoiceOpcode } from '@core/constants';
import { toBase64 } from '@core/lib';
import { createMemberKeys } from './createMemberKeys';
import { createEncryptionRules } from './createRules';
import { readEncryptionMessage, type EpochPayload, type TransitionPayload } from './readMessage';
import type { Encryption, EncryptionLibrary, EncryptionSession, EncryptionSetup, FrameCryptor } from './types';

/** The one that goes with the start of a session. It needs no answer from everyone else. */
const FIRST_TRANSITION = 0;

/** The first epoch is for a new group. */
const FIRST_EPOCH = 1;

interface EncryptionOptions extends EncryptionSetup {
  library: EncryptionLibrary;
  getCryptor: () => FrameCryptor | null;
}

/**
 * Keeps the end-to-end encryption of a connection in step with everyone else's. New keys come in two parts: first
 * everybody gets ready to read with them, and once all are, the voice server says to send with them too.
 */
export const createEncryption = (options: EncryptionOptions): Encryption => {
  const { library, userId, groupId, getUserIds, getCryptor, send, sendBinary, onFail, onChange } = options;
  const { isAllowed, reportInvalid, resetInvalid } = createEncryptionRules(options);

  let session: EncryptionSession | null = null;
  let memberKeys = createMemberKeys();

  /** Of the group. */
  let version = 0;

  /** What's sent next, by transition. */
  const pending = new Map<number, number>();

  /** What others send next or now. Null before the first transition. */
  let received: number | null = null;

  let externalSender: Uint8Array | null = null;

  const getKeys = (id: string, atVersion: number) => {
    return atVersion > 0 && session ? session.getKeys(id) : null;
  };

  const apply = (next: number) => {
    getCryptor()?.setSenderKeys(getKeys(userId, next));

    onChange({
      version: next,
      epochAuthenticator: next > 0 && session ? toBase64(session.getEpochAuthenticator()) : '',
      memberKeys: next > 0 && session ? memberKeys.get() : {},
    });
  };

  const prepare = (transitionId: number, next: number) => {
    received = next;

    for (const id of getUserIds()) {
      if (id !== userId) {
        getCryptor()?.setReceiverKeys(id, getKeys(id, next));
      }
    }

    if (transitionId === FIRST_TRANSITION) {
      apply(next);

      return;
    }

    pending.set(transitionId, next);
    send(VoiceOpcode.TransitionReady, { transition_id: transitionId });
  };

  const startGroup = (next: number) => {
    version = next;
    session?.destroy();
    memberKeys = createMemberKeys();
    session = library.createSession({ version: next, groupId, userId });

    // It's only sent once, and later groups have the same one.
    if (externalSender) {
      session.setExternalSender(externalSender);
    }

    sendBinary(VoiceOpcode.KeyPackage, session.getKeyPackage());
  };

  const start = (next: number) => {
    if (!isAllowed(next, true)) {
      return;
    }

    pending.clear();

    if (next > 0) {
      startGroup(next);
    } else {
      version = next;
      prepare(FIRST_TRANSITION, next);
    }
  };

  const handleCommit = (transitionId: number, data: Uint8Array) => {
    const changes = session?.processCommit(data);

    if (changes === 'ignored') {
      return;
    }

    if (changes) {
      memberKeys.change(changes);
      resetInvalid();
      prepare(transitionId, version);
    } else if (reportInvalid(transitionId)) {
      start(version);
    }
  };

  const handleWelcome = (transitionId: number, data: Uint8Array) => {
    const changes = session?.processWelcome(data, getUserIds());

    if (changes) {
      memberKeys.change(changes);
      resetInvalid();
      prepare(transitionId, version);
    } else if (reportInvalid(transitionId) && session) {
      sendBinary(VoiceOpcode.KeyPackage, session.getKeyPackage());
    }
  };

  const handleProposals = (data: Uint8Array) => {
    const answer = session?.processProposals(data, getUserIds());

    if (answer) {
      sendBinary(VoiceOpcode.CommitWelcome, answer);
    }
  };

  const handleTransition = ({ transition_id: id, protocol_version: next }: TransitionPayload) => {
    if (isAllowed(next, false)) {
      prepare(id, next);
    }
  };

  const handleEpoch = ({ epoch, protocol_version: next }: EpochPayload) => {
    if (!isAllowed(next, false)) {
      return;
    }

    if (epoch === FIRST_EPOCH) {
      startGroup(next);
    } else {
      version = next;
      session?.setVersion(next);
    }
  };

  const execute = (id: number) => {
    const next = pending.get(id);

    if (next !== undefined) {
      pending.delete(id);
      apply(next);
    }
  };

  const handleExternalSender = (data: Uint8Array) => {
    externalSender = data;
    session?.setExternalSender(data);
  };

  return {
    start,

    handleMessage: (message) => {
      readEncryptionMessage(message, {
        onExternalSender: handleExternalSender,
        onProposals: handleProposals,
        onCommit: handleCommit,
        onWelcome: handleWelcome,
        onTransition: handleTransition,
        onEpoch: handleEpoch,
        onExecute: execute,
        onFail,
      });
    },

    addUser: (id) => {
      if (received !== null && id !== userId) {
        getCryptor()?.setReceiverKeys(id, getKeys(id, received));
      }
    },

    destroy: () => {
      session?.destroy();
      session = null;
      pending.clear();
    },
  };
};
