import { createServer, type Socket } from 'node:net';
import { app } from 'electron';
import { listen } from '@desktop/ipc';
import { getMainWindow } from '@desktop/window';
import { PROGRAM_CHANNELS } from './channels';
import { CloseCode, createConnection, type Connection } from './createConnection';
import { findFreePath } from './findFreePath';

const MAX_CONNECTIONS = 100;

/** Those that have said who they are. */
const connections = new Map<string, Connection>();

let isStarted = false;

const tellPage = (channel: string, ...values: unknown[]) => {
  getMainWindow()?.webContents.send(channel, ...values);
};

const connect = (socket: Socket) => {
  let id = '';

  const connection = createConnection(socket, {
    onOpen: (program) => {
      ({ id } = program);
      connections.set(id, connection);
      tellPage(PROGRAM_CHANNELS.connected, program);
    },

    onRequest: (request) => tellPage(PROGRAM_CHANNELS.request, id, request),

    onClose: () => {
      if (connections.delete(id)) {
        tellPage(PROGRAM_CHANNELS.disconnected, id);
      }
    },
  });
};

const disconnectAll = () => {
  for (const connection of connections.values()) {
    connection.close(CloseCode.Normal, 'client going away');
  }

  connections.clear();
};

const start = async () => {
  const socketPath = await findFreePath();

  if (!socketPath) {
    console.warn('No place is free for other programs to connect');

    return;
  }

  const server = createServer(connect);

  server.maxConnections = MAX_CONNECTIONS;
  server.on('error', (error) => console.warn(`Other programs can't connect: ${error.message}`));
  server.listen(socketPath);

  app.on('will-quit', () => {
    disconnectAll();
    server.close();
  });
};

/** Lets games and other programs on this computer talk to the page, the way they do it with Discord. */
export const servePrograms = () => {
  listen(PROGRAM_CHANNELS.listen, () => {
    // The page was loaded again and doesn't know them.
    disconnectAll();

    if (!isStarted) {
      isStarted = true;
      void start();
    }
  });

  listen(PROGRAM_CHANNELS.send, (_event, payload) => {
    const { id, message } = payload as { id: string; message: unknown };

    connections.get(id)?.send(message);
  });

  listen(PROGRAM_CHANNELS.disconnect, (_event, payload) => {
    const { id, code, reason } = payload as { id: string; code: number; reason: string };

    connections.get(id)?.close(code, reason);
  });
};
