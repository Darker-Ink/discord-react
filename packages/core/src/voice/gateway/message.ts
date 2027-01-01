/** What arrives from a voice server. Messages about encryption are binary, and have bytes as their data. */
export interface VoiceMessage {
  op: number;
  d: unknown;

  /** Only for messages that are sent again after a resume. */
  seq?: number | null;
}

const SEQUENCE_LENGTH = 2;

export const readUint16 = (bytes: Uint8Array, offset = 0) => (bytes[offset] << 8) | bytes[offset + 1];

/** Null when it's too short to be one. Two bytes of sequence, one with the opcode, then the data. */
export const parseBinaryMessage = (data: ArrayBuffer): VoiceMessage | null => {
  const bytes = new Uint8Array(data);

  return bytes.length > SEQUENCE_LENGTH
    ? { seq: readUint16(bytes), op: bytes[SEQUENCE_LENGTH], d: bytes.subarray(SEQUENCE_LENGTH + 1) }
    : null;
};

/** What the client sends has no sequence. */
export const createBinaryMessage = (op: number, data: Uint8Array) => {
  const message = new Uint8Array(data.length + 1);

  message[0] = op;
  message.set(data, 1);

  return message;
};
