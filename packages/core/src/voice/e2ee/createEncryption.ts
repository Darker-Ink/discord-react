import { VoiceCloseCode, VoiceOpcode } from '@core/constants';
import { toBase64 } from '@core/lib';
import type { EncryptionState } from '@core/types';
import { readUint16, type VoiceMessage } from '@core/voice/gateway/message';
import type { EncryptionLibrary, EncryptionSession, FrameCryptor } from './types';

/** The one that goes with the start of a session. It needs no answer from everyone else. */
const FIRST_TRANSITION = 0;

/** The first epoch is for a new group. */
const FIRST_EPOCH = 1;

/** After this many in a row, only a new connection helps. */
const MAX_INVALID_MESSAGES = 5;

const TRANSITION_ID_LENGTH = 2;

interface TransitionPayload {
  transition_id: number;
  protocol_version: number;
}

interface EpochPayload {
  epoch: number;
  protocol_version: number;
}

interface EncryptionOptions {
  library: EncryptionLibrary;
  userId: string;

  /** The id of the channel, as the voice server knows it. */
  groupId: string;

  /** Stages can go without. */
  isOptional: () => boolean;

  /** Everyone in the call, the user too. */
  getUserIds: () => string[];

  getCryptor: () => FrameCryptor | null;
  send: (op: number, data: unknown) => void;
  sendBinary: (op: number, data: Uint8Array) => void;

  /** It can't go on. */
  onFail: (code: number) => void;

  onChange: (state: EncryptionState) => void;
}

/**
 * Keeps the end-to-end encryption of a connection in step with everyone else's. New keys come in two parts: first
 * everybody gets ready to read with them, and once all are, the voice server says to send with them too.
 */
export const createEncryption = ({
  library,
  userId,
  groupId,
  isOptional,
  getUserIds,
  getCryptor,
  send,
  sendBinary,
  onFail,
  onChange,
}: EncryptionOptions) => {
  let session: EncryptionSession | null = null;

  /** Of the group. */
  let version = 0;

  /** What's sent next, by transition. */
  const pending = new Map<number, number>();

  let invalidMessages = 0;

  /** What others send next or now. Null before the first transition. */
  let received: number | null = null;

  let externalSender: Uint8Array | null = null;

  const isAllowed = (next: number, isStart: boolean) => {
    const allowed = next > 0 || (isStart && isOptional());

    if (!allowed) {
      onFail(VoiceCloseCode.DowngradeRefused);
    }

    return allowed;
  };

  const getKeys = (id: string, atVersion: number) => {
    return atVersion > 0 && session ? session.getKeys(id) : null;
  };

  const apply = (next: number) => {
    getCryptor()?.setSenderKeys(getKeys(userId, next));

    onChange({
      version: next,
      epochAuthenticator: next > 0 && session ? toBase64(session.getEpochAuthenticator()) : '',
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

  /** Returns whether to try again. */
  const reportInvalid = (transitionId: number) => {
    invalidMessages += 1;

    if (invalidMessages >= MAX_INVALID_MESSAGES) {
      invalidMessages = 0;
      onFail(VoiceCloseCode.RepeatedInvalidMessages);

      return false;
    }

    send(VoiceOpcode.InvalidCommitWelcome, { transition_id: transitionId });

    return true;
  };

  const handleCommit = (transitionId: number, data: Uint8Array) => {
    const result = session?.processCommit(data) ?? 'failed';

    if (result === 'applied') {
      invalidMessages = 0;
      prepare(transitionId, version);
    } else if (result === 'failed' && reportInvalid(transitionId)) {
      start(version);
    }
  };

  const handleWelcome = (transitionId: number, data: Uint8Array) => {
    if (session?.processWelcome(data, getUserIds()) === 'applied') {
      invalidMessages = 0;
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

  const handleBinary = (op: number, data: Uint8Array) => {
    if (op === VoiceOpcode.ExternalSender) {
      externalSender = data;
      session?.setExternalSender(data);
    } else if (op === VoiceOpcode.Proposals) {
      handleProposals(data);
    } else if (data.length < TRANSITION_ID_LENGTH) {
      onFail(VoiceCloseCode.InvalidEncryptionMessage);
    } else {
      const handle = op === VoiceOpcode.Welcome ? handleWelcome : handleCommit;

      handle(readUint16(data), data.subarray(TRANSITION_ID_LENGTH));
    }
  };

  return {
    /** `version` is the one that the voice server chose for the call. */
    start,

    handleMessage: ({ op, d }: VoiceMessage) => {
      if (d instanceof Uint8Array) {
        handleBinary(op, d);
      } else if (op === VoiceOpcode.PrepareTransition) {
        handleTransition(d as TransitionPayload);
      } else if (op === VoiceOpcode.PrepareEpoch) {
        handleEpoch(d as EpochPayload);
      } else if (op === VoiceOpcode.ExecuteTransition) {
        execute((d as Pick<TransitionPayload, 'transition_id'>).transition_id);
      }
    },

    /** For someone who joined after the last transition was prepared. */
    addUser: (id: string) => {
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

export type Encryption = ReturnType<typeof createEncryption>;
