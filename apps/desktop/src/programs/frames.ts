/** What a frame is. Programs know these numbers from Discord. */
export const FrameType = { Handshake: 0, Message: 1, Close: 2, Ping: 3, Pong: 4 };

export interface Frame {
  type: number;
  content: unknown;
}

const HEADER_SIZE = 8;
const MAX_FRAME_SIZE = 3 * 1024 * 1024;
const MAX_WAITING_SIZE = 5 * 1024 * 1024;

const isKnownType = (type: number) => Object.values(FrameType).includes(type);

export const writeFrame = (type: number, content: unknown) => {
  const body = Buffer.from(JSON.stringify(content));
  const header = Buffer.alloc(HEADER_SIZE);

  header.writeInt32LE(type, 0);
  header.writeInt32LE(body.length, 4);

  return Buffer.concat([header, body]);
};

/** Makes a function that takes what arrives and gives the frames that are complete. It throws when they're wrong. */
export const createFrameReader = () => {
  let waiting = Buffer.alloc(0);

  const readFrame = (): Frame | null => {
    if (waiting.length < HEADER_SIZE) {
      return null;
    }

    const type = waiting.readInt32LE(0);
    const end = HEADER_SIZE + waiting.readInt32LE(4);

    if (!isKnownType(type) || end < HEADER_SIZE) {
      throw new Error('protocol error');
    }

    if (end - HEADER_SIZE > MAX_FRAME_SIZE) {
      throw new Error('message too large');
    }

    if (waiting.length < end) {
      return null;
    }

    const content: unknown = JSON.parse(waiting.toString('utf8', HEADER_SIZE, end));

    waiting = waiting.subarray(end);

    return { type, content };
  };

  return (data: Buffer): Frame[] => {
    const frames: Frame[] = [];

    if (waiting.length + data.length > MAX_WAITING_SIZE) {
      throw new Error('total buffer size exceeded');
    }

    waiting = Buffer.concat([waiting, data]);

    for (let frame = readFrame(); frame; frame = readFrame()) {
      frames.push(frame);
    }

    return frames;
  };
};
