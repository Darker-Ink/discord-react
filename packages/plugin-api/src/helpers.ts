import type { Channel, Guild, Message, OutgoingMessage } from '@discord/core';
import type { IconProps, MenuItemProps } from 'discord-mana';
import type { ComponentType, MouseEvent } from 'react';

/** What's known where a button is. */
export interface ButtonPlaces {
  /** The bar on the top right of a message. */
  message: { message: Message };

  /** The top of a channel, next to the pins. */
  header: { channel: Channel };

  /** The right side of the box for writing messages. */
  'chat-input': { channel: Channel };
}

export interface PluginButton {
  icon: ComponentType<IconProps>;

  /** The tooltip, and what screen readers say. */
  label: string;

  onClick: (event: MouseEvent<HTMLElement>) => void;
  isActive?: boolean;
}

/** What's known in a menu. */
export interface PluginMenus {
  message: { message: Message };

  /** For a message that was found with the search. */
  'search-result': { message: Message; channel: Channel };

  /** Wherever a person is clicked. `guildId` is empty in direct messages. */
  user: { userId: string; guildId?: string | null; channelId?: string | null };

  /** A DM or group in the list. */
  'private-channel': { channelId: string };

  channel: { channel: Channel; guild: Guild };
  category: { category: Channel; guildId: string };
  thread: { thread: Channel };
  server: { guildId: string };

  /** The one under the name of the server. */
  'server-header': { guild: Guild };
}

/** Shown as `mana.MenuItem`. */
export type PluginMenuItem = MenuItemProps;

export interface PluginCommandOption {
  name: string;
  description: string;
  type: 'text' | 'number' | 'switch' | 'user' | 'channel';
  isRequired?: boolean;
}

/** One of the commands that open with a slash. Only the user has it. */
export interface PluginCommand {
  name: string;
  description: string;
  options?: PluginCommandOption[];

  /** The text that it returns is only shown to the user. `values` are by the name of the option, people and channels as ids. */
  run: (info: {
    channel: Channel;
    values: Record<string, string | number | boolean | undefined>;
  }) => MaybePromise<string | void>;
}

export interface MessageChangeInfo {
  channelId: string;

  /** It was sent before. Only its `content` can change then. */
  isEdit: boolean;
}

/** What they return is used right away, so nothing in them should take long. */
export interface PluginHelpers {
  /** `create` can use hooks, and return null for no button. */
  addButton: <Place extends keyof ButtonPlaces>(
    place: Place,
    create: (props: ButtonPlaces[Place]) => PluginButton | null,
  ) => () => void;

  /** Adds items to the end of a menu. `create` can use hooks. */
  addMenuItems: <Name extends keyof PluginMenus>(
    menu: Name,
    create: (props: PluginMenus[Name]) => (PluginMenuItem | null)[],
  ) => () => void;

  addCommand: (command: PluginCommand) => () => void;

  /** Adds something under the content of every message. It's a component, so return null for nothing. */
  addMessageExtra: (Extra: ComponentType<{ message: Message }>) => () => void;

  /** Changes a message before it's sent or edited. Null stops it. */
  beforeSend: (
    change: (message: OutgoingMessage, info: MessageChangeInfo) => MaybePromise<OutgoingMessage | null>,
  ) => () => void;

  /** Changes how a message in the chat looks, only for the user. Null hides it. Runs once for each version of a message. */
  beforeShow: (change: (message: Message) => Message | null) => () => void;
}

type MaybePromise<Value> = Value | Promise<Value>;
