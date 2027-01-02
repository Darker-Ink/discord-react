import type { EncryptionState } from '@core/types';
import type { VoiceMessage } from '@core/voice/gateway/message';

/**
 * The keys of one person, for one epoch of the group. Only the library knows what's in it, which can be that there are
 * none for someone who isn't in the group.
 */
export type FrameKeys = unknown;

/** Encrypts and decrypts what goes through a connection. Before it has the keys for a frame, the frame is left out. */
export interface FrameCryptor {
  /** Call these before anything is sent or received. */
  addSender: (sender: RTCRtpSender) => void;

  addReceiver: (receiver: RTCRtpReceiver) => void;

  /** What's sent needs to know how much of a frame has to stay readable, which depends on the codec. */
  setCodecs: (audio: string, video: string) => void;

  /** Whose sound and video it is that comes with an ssrc. A video of null keeps the one that was there. */
  setSsrcs: (userId: string, audioSsrc: number, videoSsrc: number | null) => void;

  /** Null for a call without encryption, where frames go through as they are. */
  setSenderKeys: (keys: FrameKeys | null) => void;

  /** Null as for the sender. The ones before still work for a moment, because some frames are late. */
  setReceiverKeys: (userId: string, keys: FrameKeys | null) => void;

  removeUser: (userId: string) => void;
  destroy: () => void;
}

/** The public keys that changed, by user id. Null or an empty one is for someone who left the group. */
export type MemberKeyChanges = Record<string, ArrayBuffer | Uint8Array | null>;

/** The user's place in the group of everyone in a call. All of them have to agree on who's in it. */
export interface EncryptionSession {
  /** For a new version of the protocol within the same group. */
  setVersion: (version: number) => void;

  /** Asks to be added. */
  getKeyPackage: () => Uint8Array;

  /** The voice server, which can suggest to add and remove people. */
  setExternalSender: (data: Uint8Array) => void;

  /** Returns what to answer, or null when there's nothing to. `userIds` are the ones that may be in the group. */
  processProposals: (data: Uint8Array, userIds: string[]) => Uint8Array | null;

  /** `ignored` is for one of another group, null for one that failed. */
  processCommit: (data: Uint8Array) => MemberKeyChanges | 'ignored' | null;

  /** The user was added to a group. Null when that failed. */
  processWelcome: (data: Uint8Array, userIds: string[]) => MemberKeyChanges | null;

  /** From the newest epoch. */
  getKeys: (userId: string) => FrameKeys;

  /** The same for everyone in the group. */
  getEpochAuthenticator: () => Uint8Array;

  destroy: () => void;
}

/** What Discord calls DAVE. The `@discord/dave` package has it, with Discord's own library. */
export interface EncryptionLibrary {
  /** The newest version of the protocol that it knows. */
  maxVersion: number;

  createSession: (options: { version: number; groupId: string; userId: string }) => EncryptionSession;

  createCryptor: () => FrameCryptor;
}

/** Loads the library for a call. Null where the browser can't do it. Calls that need it refuse the connection then. */
export type LoadEncryption = () => Promise<EncryptionLibrary | null>;

/** What the encryption of one connection needs to know, and where it says what it wants. */
export interface EncryptionSetup {
  userId: string;

  /** The id of the channel, as the voice server knows it. */
  groupId: string;

  /** Stages can go without. */
  isOptional: () => boolean;

  /** Everyone in the call, the user too. */
  getUserIds: () => string[];

  send: (op: number, data: unknown) => void;
  sendBinary: (op: number, data: Uint8Array) => void;

  /** It can't go on. */
  onFail: (code: number) => void;

  onChange: (state: EncryptionState) => void;
}

/** Keeps the keys of a connection in step with everyone else's. */
export interface Encryption {
  /** `version` is the one that the voice server chose for the call. */
  start: (version: number) => void;

  handleMessage: (message: VoiceMessage) => void;

  /** For someone who joined after the last transition was prepared. */
  addUser: (userId: string) => void;

  destroy: () => void;
}
