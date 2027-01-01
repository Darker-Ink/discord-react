import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { createConnection } from 'node:net';
import path from 'node:path';
import { createFrameReader, FrameType, writeFrame } from './frames';

/** Programs try this many. The first ones may belong to Discord or another client. */
const PATHS = 10;

const ANSWER_TIME = 1000;

const getFolder = () => {
  const { XDG_RUNTIME_DIR, TMPDIR, TMP, TEMP } = process.env;

  return XDG_RUNTIME_DIR || TMPDIR || TMP || TEMP || '/tmp';
};

/** Where programs look for Discord. */
const getPath = (index: number) => {
  return process.platform === 'win32'
    ? `\\\\?\\pipe\\discord-ipc-${index}`
    : path.join(getFolder(), `discord-ipc-${index}`);
};

/** A client that's still there answers, or at least lets the program connect. */
const isUsed = (socketPath: string) => {
  return new Promise<boolean>((resolve) => {
    const socket = createConnection(socketPath);
    const read = createFrameReader();

    const finish = (result: boolean) => {
      clearTimeout(timer);
      socket.destroy();
      resolve(result);
    };

    const timer = setTimeout(() => finish(true), ANSWER_TIME);

    socket.on('error', () => finish(false));
    socket.on('connect', () => socket.write(writeFrame(FrameType.Ping, randomUUID())));

    socket.on('data', (data: Buffer) => {
      try {
        if (read(data).some(({ type }) => type === FrameType.Pong)) {
          finish(true);
        }
      } catch {
        finish(true);
      }
    });
  });
};

/** The first path that no other client uses. Null when all are taken. */
export const findFreePath = async (): Promise<string | null> => {
  for (let index = 0; index < PATHS; index += 1) {
    const socketPath = getPath(index);

    if (!(await isUsed(socketPath))) {
      if (process.platform !== 'win32') {
        // Left behind by a client that crashed.
        await rm(socketPath, { force: true });
      }

      return socketPath;
    }
  }

  return null;
};
