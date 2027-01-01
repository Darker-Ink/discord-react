import type { Session } from './wasm/libdave';

/** Null for someone who isn't in the group. */
export type KeyRatchet = ReturnType<Session['GetKeyRatchet']>;

/** What the rest of the client knows as `FrameKeys`. */
export interface Keys {
  ratchet: KeyRatchet;
}

export type Direction = 'encrypt' | 'decrypt';

export interface TransformOptions {
  direction: Direction;
}

export interface FrameStreams {
  readable: ReadableStream;
  writable: WritableStream;
}

/** What the page tells the worker that encrypts and decrypts. */
export type WorkerMessage =
  | ({ type: 'streams' } & TransformOptions & FrameStreams)
  | { type: 'codecs'; audio: string; video: string }
  | { type: 'ssrcs'; userId: string; audio: number; video: number | null }

  /** Null for no encryption. */
  | { type: 'sender-keys'; keys: Keys | null }
  | { type: 'receiver-keys'; userId: string; keys: Keys | null }
  | { type: 'remove-user'; userId: string };
