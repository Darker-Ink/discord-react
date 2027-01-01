import type { CommandIndex, SendError, UsedCommand } from '@core/types';

export interface InteractionClientEvents {
  /** `key` comes from `getCommandSourceKey`. */
  COMMANDS_LOAD_START: { key: string };

  COMMANDS_LOADED: { key: string; index: CommandIndex };
  COMMANDS_LOAD_FAILED: { key: string };

  /** Discord didn't know the version of a command that was used. */
  COMMANDS_OUTDATED: { applicationId: string };

  /** The app has the command and can take a while to answer. */
  COMMAND_DELIVERED: { channelId: string; nonce: string; interactionId: string };

  USED_COMMAND_LOADED: { channelId: string; messageId: string; command: UsedCommand };

  COMMAND_FAILED: { channelId: string; nonce: string; error: SendError };

  COMPONENT_SEND_START: { messageId: string; nonce: string; customId: string; values?: string[] };

  /** Without an error it worked. */
  COMPONENT_SEND_END: { messageId: string; nonce: string; error?: SendError };

  FORM_SEND_START: void;
  FORM_SEND_FAILED: { error: SendError };
  FORM_CLOSE: void;
}
