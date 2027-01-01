import { createContext, useContext, type MouseEvent, type ReactNode } from 'react';
import type { SystemMessageActions } from '../SystemMessage/SystemMessageActions';
import type { LinkEmbedActions } from '../CodedLinks/types';
import type { APIMessage } from '../Message/types';
import type { APIProfileUser } from '../UserProfile/types';
import type { ComponentButtonSKU } from './ComponentButton';

// What clicking things in a message does outside the bot's interactions. The client opens links behind its
// "leaving Discord" confirmation and premium buttons in its store modals; apps can hook in here.
export interface MessageActions extends SystemMessageActions, LinkEmbedActions {
  /** Opens a link button's URL. Defaults to a new tab. */
  openLink: (url: string) => void;
  onLinkContextMenu?: (event: MouseEvent<HTMLElement>, url: string) => void;
  /** Store data of a premium button's SKU; while it's unknown the button shows its loading dots. */
  resolveSKU?: (skuId: string) => ComponentButtonSKU | null | undefined;
  /** Opens the SKU's details (the client's store modal). */
  openSKU?: (skuId: string) => void;
  /** "Dismiss message" of an ephemeral message. */
  onDismissMessage?: () => void;
  /** Votes in the message's poll; no answers take the vote back. Without it, polls can only be read. */
  onPollVote?: (message: APIMessage, answerIds: number[]) => void | Promise<unknown>;
  /** Shows who voted in the message's poll, starting with an answer if one was clicked. */
  onShowPollVotes?: (message: APIMessage, answerId?: number) => void;
  /**
   * A clickable mention, emoji or channel link in rendered markdown was clicked (the client opens profile and
   * role popouts, emoji details or navigates there).
   */
  onMarkdownInteraction?: (interaction: MarkdownInteraction) => void;
  /**
   * Content for the popout a user or role mention opens (the client's profile and role member popouts). Without
   * it, user mentions open the built-in `UserPopout` when the resolvers have `getUserProfile`, and nothing else
   * opens anything.
   */
  renderMarkdownPopout?: (target: MarkdownPopoutTarget) => ReactNode;
  /**
   * Content for the popout a message's author (name or avatar) and user mentions open, e.g. `UserPopout` with
   * `disableUserProfileLink`. Without it, they open the built-in `UserPopout` when the resolvers have
   * `getUserProfile`. `renderMarkdownPopout` wins for mentions.
   */
  renderUserPopout?: (target: UserPopoutTarget) => ReactNode;
  /** Loads what that popout needs. It opens once this is done, and shows `UserPopoutLoading` when it takes a while. */
  preloadUserPopout?: (target: Omit<UserPopoutTarget, 'closePopout'>) => Promise<unknown>;
  /** Content for the popout of an emoji in rendered markdown, which tells where it's from. Without it nothing opens. */
  renderEmojiPopout?: (target: EmojiPopoutTarget) => ReactNode;
  /** A command in rendered markdown. Without it, it's a link when the resolvers know the command. */
  renderCommandMention?: (target: CommandMentionTarget) => ReactNode;
  /**
   * Content for the popout of the command above an app's message, which tells what was filled in. Without it nothing
   * opens.
   */
  renderUsedCommandPopout?: (target: UsedCommandPopoutTarget) => ReactNode;
}

/** A command that's mentioned like `</play song:1234>`. */
export interface CommandMentionTarget {
  /** With the names of its subcommand group and subcommand. */
  name: string;
  /** Like `ApplicationCommand.id`. */
  commandKey: string;
  /** Null when it isn't in a channel. */
  channelId: string | null;
  /** How it looks: a link, or plain text without `onClick`. */
  render: (onClick?: () => void) => ReactNode;
}

export interface UsedCommandPopoutTarget {
  messageId: string;
  channelId: string;
  /** Fits the popout in the window again, after its size changed. */
  updatePosition: () => void;
}

/** The emoji a popout is for. */
export interface EmojiPopoutTarget {
  /** Like it's written in the message, with its colons. */
  name: string;
  /** The character of a unicode emoji. */
  surrogate?: string;
  /** Custom emoji. */
  emojiId?: string;
  isAnimated: boolean;
  closePopout: () => void;
  /** Fits the popout in the window again, after its size changed. */
  updatePosition: () => void;
}

/** The user an author or a mention opens a popout for. */
export interface UserPopoutTarget {
  user: APIProfileUser;
  guildId: string | null;
  channelId: string | null;
  closePopout: () => void;
}

/** The mention a markdown popout is for. */
export type MarkdownPopoutTarget =
  | { type: 'user'; userId: string; guildId: string | null; channelId: string | null }
  | { type: 'role'; roleId: string | null; guildId: string; channelId: string };

/** What a reader clicked in rendered markdown. */
export type MarkdownInteraction =
  | { type: 'user'; userId: string | null; event: MouseEvent<HTMLElement> }
  | { type: 'role'; roleId: string | null; guildId: string | null; event: MouseEvent<HTMLElement> }
  | {
      type: 'channel';
      guildId: string | null;
      channelId: string | null;
      messageId: string | null;
      event: MouseEvent<HTMLElement>;
    }
  | { type: 'command'; commandId: string; commandName: string; event: MouseEvent<HTMLElement> }
  | { type: 'emoji'; emojiId: string | null; name: string; event: MouseEvent<HTMLElement> }
  | { type: 'link'; href: string; event: MouseEvent<HTMLElement> }
  | {
      type: 'staticRoute';
      guildId: string | null;
      route: string;
      itemId: string | null;
      event: MouseEvent<HTMLElement>;
    };

export const openLinkInNewTab = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer');
};

export const DEFAULT_MESSAGE_ACTIONS: MessageActions = { openLink: openLinkInNewTab };

export const MessageActionsContext = createContext<MessageActions>(DEFAULT_MESSAGE_ACTIONS);

MessageActionsContext.displayName = 'MessageActionsContext';

export const useMessageActions = () => useContext(MessageActionsContext);
