import type { ConnectedProgram, DesktopPrograms } from '@discord/core';
import { client } from '@/shared/lib/client';
import { COMMANDS } from './commands';
import { programs } from './connected';
import { CLOSE_REASONS, ErrorCode, ProgramError, UNKNOWN_ERROR } from './ProgramError';
import type { Program, ProgramRequest } from './types';

/** What programs get to know about Discord itself. */
const CONFIG = { cdn_host: 'cdn.discordapp.com', api_endpoint: '//discord.com/api', environment: 'production' };

const describeUser = () => {
  const { user } = client.stores.currentUser.getState();

  return (
    user && {
      id: user.id,
      username: user.username,
      discriminator: user.discriminator,
      global_name: user.global_name,
      avatar: user.avatar,
      avatar_decoration_data: user.avatar_decoration_data ?? null,
      bot: false,
      flags: user.public_flags ?? 0,
      public_flags: user.public_flags ?? 0,
      premium_type: 0,
    }
  );
};

const connect = async (bridge: DesktopPrograms, { id, applicationId, version }: ConnectedProgram) => {
  const refuse = ({ code, reason }: (typeof CLOSE_REASONS)[keyof typeof CLOSE_REASONS]) => {
    bridge.disconnect(id, code, reason);
  };

  if (!applicationId) {
    return refuse(CLOSE_REASONS.noClientId);
  }

  const application = await client.appActivities.getApplication(applicationId).catch(() => null);

  if (!application) {
    return refuse(CLOSE_REASONS.invalidClientId);
  }

  const user = describeUser();

  if (!user) {
    return refuse(CLOSE_REASONS.loggedOut);
  }

  programs.set(id, { id, application, events: new Set() });
  bridge.send(id, { cmd: 'DISPATCH', evt: 'READY', nonce: null, data: { v: version, config: CONFIG, user } });
};

const disconnect = (id: string) => {
  if (programs.delete(id)) {
    client.appActivities.set(id, null);
  }
};

const run = (program: Program, request: ProgramRequest) => {
  const command = COMMANDS[request.cmd];

  if (!request.nonce) {
    throw new ProgramError(ErrorCode.InvalidPayload, 'Payload requires a nonce');
  }

  if (!command) {
    throw new ProgramError(ErrorCode.InvalidCommand, `Invalid command: ${request.cmd}`);
  }

  return command(program, request);
};

const answer = async (bridge: DesktopPrograms, program: Program, request: ProgramRequest) => {
  const { cmd, nonce = null } = request;

  try {
    bridge.send(program.id, { cmd, nonce, evt: null, data: (await run(program, request)) ?? null });
  } catch (error) {
    const { code, message } = error instanceof ProgramError ? error : UNKNOWN_ERROR;

    bridge.send(program.id, { cmd, nonce, evt: 'ERROR', data: { code, message } });
  }
};

/** Lets games, editors and other programs on this computer show what the user does in them. Only in the desktop app. */
export const startPrograms = () => {
  const bridge = window.desktop?.programs;
  let isListening = false;

  if (!bridge) {
    return;
  }

  // They need to know who the user is.
  client.subscribe('READY', () => {
    if (isListening) {
      return;
    }

    isListening = true;

    bridge.listen({
      onConnect: (program) => void connect(bridge, program),
      onDisconnect: disconnect,

      onRequest: (id, request) => {
        const program = programs.get(id);

        if (program && typeof request === 'object' && request !== null) {
          void answer(bridge, program, request as ProgramRequest);
        }
      },
    });
  });
};
