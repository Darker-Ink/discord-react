import { ApplicationCommandOptionType } from 'discord-api-types/v10';
import { ChannelType, Permissions } from '@core/constants';
import type { PermissionReader } from '@core/permissions';
import type { Stores } from '@core/stores';
import type { Channel, OutgoingMessage } from '@core/types';
import { getUserSetting } from '@core/userSettings';

const { String: Text, Integer, User } = ApplicationCommandOptionType;

export interface BuiltInOption {
  name: string;
  type: ApplicationCommandOptionType;
  isRequired?: boolean;
  maxLength?: number;
}

const OPTIONAL_TEXT: BuiltInOption[] = [{ name: 'message', type: Text }];
const TEXT: BuiltInOption[] = [{ name: 'message', type: Text, isRequired: true }];
const USER: BuiltInOption = { name: 'user', type: User, isRequired: true };
const REASON: BuiltInOption = { name: 'reason', type: Text };

/** Commands that Discord's own client has. */
export const BUILT_IN_COMMANDS = {
  shrug: OPTIONAL_TEXT,
  tableflip: OPTIONAL_TEXT,
  unflip: OPTIONAL_TEXT,
  tts: TEXT,
  me: TEXT,
  spoiler: TEXT,

  /** Empty takes the nickname away. */
  nick: [{ name: 'new_nick', type: Text, maxLength: 32 }],

  thread: [{ name: 'name', type: Text, isRequired: true, maxLength: 100 }, ...TEXT],
  kick: [USER, REASON],

  /** `delete_messages` is how far back they're deleted, in seconds. */
  ban: [USER, { name: 'delete_messages', type: Integer, isRequired: true }, REASON],

  /** `duration` is in seconds. */
  timeout: [USER, { name: 'duration', type: Integer, isRequired: true }, REASON],

  msg: [USER, ...TEXT],
} satisfies Record<string, BuiltInOption[]>;

export type BuiltInName = keyof typeof BUILT_IN_COMMANDS;

/** By the name of the option. */
export type BuiltInValues = Partial<Record<string, string | number>>;

/** The ones that only change the text. */
const TEXTS: Partial<Record<BuiltInName, (text: string) => OutgoingMessage>> = {
  shrug: (text) => ({ content: String.raw`${text} ¯\_(ツ)_/¯`.trim() }),
  tableflip: (text) => ({ content: `${text} (╯°□°)╯︵ ┻━┻`.trim() }),
  unflip: (text) => ({ content: `${text} ┬─┬ノ( º _ ºノ)`.trim() }),
  tts: (text) => ({ content: text, isTts: true }),
  me: (text) => ({ content: `_${text}_` }),
  spoiler: (text) => ({ content: `||${text}||`.trim() }),
};

/** The message of a command that sends one in the same channel. */
export const getBuiltInMessage = (name: BuiltInName, { message = '' }: BuiltInValues) => TEXTS[name]?.(String(message));

type UsedStores = Pick<Stores, 'channels' | 'userSettings'>;

const THREAD_PERMISSIONS = Permissions.CreatePublicThreads | Permissions.ReadMessageHistory;
const THREAD_PARENTS: number[] = [ChannelType.GuildText, ChannelType.GuildAnnouncement];

/** Commands for which the server or the settings decide. */
const isAvailable = (name: BuiltInName, channel: Channel, stores: UsedStores, permissions: PermissionReader) => {
  const { id, guild_id: guildId, type } = channel;
  const canInChannel = (permission: bigint) => permissions.canInChannel(id, permission);
  const canInGuild = (permission: bigint) => guildId !== undefined && permissions.canInGuild(guildId, permission);

  switch (name) {
    case 'tts':
      return (
        guildId !== undefined &&
        canInChannel(Permissions.SendTTSMessages) &&
        getUserSetting(stores.userSettings.getState().settings, 'enableTtsCommand')
      );

    case 'nick':
      return canInGuild(Permissions.ChangeNickname) || canInGuild(Permissions.ManageNicknames);

    case 'thread':
      return THREAD_PARENTS.includes(type) && canInChannel(THREAD_PERMISSIONS);

    case 'kick':
      return canInGuild(Permissions.KickMembers);

    case 'ban':
      return canInGuild(Permissions.BanMembers);

    case 'timeout':
      return canInGuild(Permissions.ModerateMembers);

    default:
      return true;
  }
};

export const getBuiltInCommands = (channelId: string, stores: UsedStores, permissions: PermissionReader) => {
  const channel = stores.channels.getState().channels[channelId];
  const names = Object.keys(BUILT_IN_COMMANDS) as BuiltInName[];

  return channel ? names.filter((name) => isAvailable(name, channel, stores, permissions)) : [];
};
