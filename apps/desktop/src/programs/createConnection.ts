import { randomUUID } from 'node:crypto';
import type { Socket } from 'node:net';
import type { ConnectedProgram } from '@discord/core';
import { createFrameReader, FrameType, writeFrame, type Frame } from './frames';

/** Why a connection ends. Programs know these numbers from Discord. */
export const CloseCode = { Normal: 1000, Unsupported: 1003, Abnormal: 1006, InvalidVersion: 4004 };

const VERSION = 1;
const HANDSHAKE_TIME = 10_000;

interface ConnectionListeners {
  /** Once the program has said who it is. */
  onOpen: (program: ConnectedProgram) => void;

  onRequest: (request: unknown) => void;
  onClose: () => void;
}

export interface Connection {
  send: (message: unknown) => void;
  close: (code: number, reason: string) => void;
}

/** One program that talks to the client. */
export const createConnection = (socket: Socket, listeners: ConnectionListeners): Connection => {
  const read = createFrameReader();
  let isOpen = false;

  const write = (type: number, content: unknown) => {
    if (socket.writable) {
      socket.write(writeFrame(type, content));
    }
  };

  const close = (code: number, message: string) => {
    if (socket.writable) {
      socket.end(writeFrame(FrameType.Close, { code, message }), () => socket.destroy());
    }
  };

  const timer = setTimeout(() => close(CloseCode.Abnormal, 'Handshake timeout'), HANDSHAKE_TIME);

  const open = (content: unknown) => {
    const { v, client_id: applicationId } = (content ?? {}) as { v?: unknown; client_id?: unknown };
    const version = Number(v);

    if (isOpen) {
      throw new Error('already did handshake');
    }

    if (!(version >= 1 && version <= VERSION)) {
      close(CloseCode.InvalidVersion, `Invalid Version: ${version}`);

      return;
    }

    isOpen = true;
    clearTimeout(timer);

    listeners.onOpen({
      id: randomUUID(),
      applicationId: typeof applicationId === 'string' ? applicationId : '',
      version,
    });
  };

  const answer = ({ type, content }: Frame) => {
    switch (type) {
      case FrameType.Handshake:
        open(content);
        break;

      case FrameType.Message:
        if (!isOpen) {
          throw new Error('did not handshake');
        }

        listeners.onRequest(content);
        break;

      case FrameType.Ping:
        write(FrameType.Pong, content);
        break;

      case FrameType.Close:
        close(CloseCode.Normal, 'client disconnect');
        break;
    }
  };

  socket.on('data', (data: Buffer) => {
    try {
      read(data).forEach(answer);
    } catch (error) {
      close(CloseCode.Unsupported, error instanceof Error ? error.message : '');
    }
  });

  // It closes right after.
  socket.on('error', () => undefined);

  socket.on('close', () => {
    clearTimeout(timer);
    listeners.onClose();
  });

  return { send: (message) => write(FrameType.Message, message), close };
};
