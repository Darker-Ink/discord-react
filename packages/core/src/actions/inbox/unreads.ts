import {
  PreloadedUserSettings_ChannelSettings as ChannelSettings,
  PreloadedUserSettings_GuildSettings as GuildSettings,
} from 'discord-protos/dist/discord_protos/discord_users/v1/PreloadedUserSettings';
import type { ActionContext } from '@core/actions/context';
import type { ReadStateActions } from '@core/actions/readStates';
import type { SettingsEditor } from '@core/actions/settings/createSettingsEditor';
import { Routes, SaveDelay } from '@core/constants';
import { createUnreadEntryReader, DIRECT_SETTINGS_ID, EVENTS_SETTINGS_ID } from '@core/inbox';
import { isNewer } from '@core/lib';
import type { Message, UnreadEntry } from '@core/types';

const PAGE_SIZE = 30;

interface UsedActions {
  settings: Pick<SettingsEditor, 'edit'>;
  readStates: ReadStateActions;
}

/** The list of everything with something new. It's made once when it opens, so that it doesn't jump around. */
export const createUnreadActions = (context: ActionContext, { settings, readStates }: UsedActions) => {
  const { rest, dispatcher, stores } = context;
  const { getEntries, isGone } = createUnreadEntryReader(context);

  /** What was marked as read, the latest one last. */
  let undoStack: UnreadEntry[] = [];

  /** Changes every time that the list is opened, because an older answer can arrive later. */
  let session = 0;

  const getState = () => stores.unreadInbox.getState();
  const setEntries = (entries: UnreadEntry[]) => dispatcher.dispatch('UNREAD_INBOX_CHANGE', { entries });

  const change = (id: string, changes: Partial<UnreadEntry>) => {
    setEntries(getState().entries.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry)));
  };

  const isInside = ({ lastReadId, latestId }: UnreadEntry, { id }: Message) => {
    return isNewer(id, lastReadId) && !isNewer(id, latestId);
  };

  /** Without a request when the chat has all of them. */
  const findLoaded = (entry: UnreadEntry) => {
    const { messages = [], hasMoreAfter = true } = stores.messages.getState().histories[entry.id] ?? {};
    const isAllThere = !hasMoreAfter && messages.some(({ id }) => id === entry.lastReadId);

    return isAllThere ? messages.filter((message) => !message.sendState && isInside(entry, message)) : undefined;
  };

  /** From when the list was open before, if nothing is new since. */
  const findKept = ({ id, lastReadId, latestId }: UnreadEntry) => {
    return getState().kept.find((entry) => {
      return entry.id === id && entry.lastReadId === lastReadId && entry.latestId === latestId;
    })?.messages;
  };

  const show = (entry: UnreadEntry): UnreadEntry => {
    const messages = entry.type === 'messages' ? (findLoaded(entry) ?? findKept(entry)) : [];

    return messages ? { ...entry, messages, isShown: true, isLoaded: true } : entry;
  };

  const request = async (entry: UnreadEntry) => {
    const current = session;

    const result = await rest
      .get<Message[]>(Routes.messages.all(entry.id), { query: { limit: PAGE_SIZE, around: entry.lastReadId } })
      .then(
        (messages) => ({ messages: messages.toReversed().filter((message) => isInside(entry, message)) }),
        () => ({ hasFailed: true }),
      );

    if (current === session) {
      change(entry.id, { isShown: true, isLoaded: true, ...result });
      dispatcher.dispatch('UNREAD_INBOX_CHANGE', { status: 'more' });
    }
  };

  /** Shows the next ones, until there's one that has to be loaded. */
  const loadMore = async () => {
    if (getState().status === 'loading') {
      return;
    }

    let missing: UnreadEntry | undefined;

    const entries = getState().entries.map((entry) => {
      if (missing || entry.isLoaded || entry.isRead) {
        return entry;
      }

      if (entry.isCollapsed) {
        return entry.isShown ? entry : { ...entry, isShown: true };
      }

      const shown = show(entry);

      missing = shown.isLoaded ? undefined : shown;

      return shown;
    });

    dispatcher.dispatch('UNREAD_INBOX_CHANGE', { entries, status: missing ? 'loading' : 'done' });

    if (missing) {
      await request(missing);
    }
  };

  const removeGone = () => {
    const { entries } = getState();
    const left = entries.filter((entry) => !isGone(entry));

    if (left.length < entries.length) {
      setEntries(left);
    }
  };

  const saveCollapsed = ({ id, guildId, type }: UnreadEntry, isCollapsed: boolean) => {
    const guildKey = guildId ?? DIRECT_SETTINGS_ID;
    const channelKey = type === 'events' ? EVENTS_SETTINGS_ID : id;

    settings.edit(
      'settings',
      'guilds',
      (section) => {
        section.guilds[guildKey] ??= GuildSettings.create();
        section.guilds[guildKey].channels[channelKey] ??= ChannelSettings.create();
        section.guilds[guildKey].channels[channelKey].collapsedInInbox = isCollapsed;
      },
      { delay: SaveDelay.Often },
    );
  };

  const markRead = ({ id, type, latestId }: UnreadEntry) => {
    return type === 'events' ? readStates.markEventsRead(id) : readStates.markReadUntil(id, latestId);
  };

  return {
    /** Makes the list. Gives back what ends it. */
    openUnreads: () => {
      session += 1;
      undoStack = [];

      const entries = getEntries();

      dispatcher.dispatch('UNREAD_INBOX_CHANGE', { entries, status: entries.length > 0 ? 'more' : 'done' });

      const unsubscribe = [stores.guildSettings.subscribe(removeGone), stores.channels.subscribe(removeGone)];

      return () => {
        session += 1;
        unsubscribe.forEach((stop) => stop());

        dispatcher.dispatch('UNREAD_INBOX_CHANGE', {
          entries: [],
          kept: getState().entries.filter(({ messages }) => messages.length > 0),
          status: 'done',
        });
      };
    },

    loadMoreUnreads: loadMore,

    /** It stays in the list with `isRead`, until `removeUnread`. */
    readUnread: async (entry: UnreadEntry) => {
      const { mentionCount = entry.mentionCount } = stores.readStates.getState().readStates.get(entry.id) ?? {};

      undoStack.push({ ...entry, mentionCount });
      change(entry.id, { isRead: true });
      await markRead(entry);
    },

    /** There was nothing in it after all. */
    dropUnread: async (entry: UnreadEntry) => {
      setEntries(getState().entries.filter(({ id }) => id !== entry.id));
      await markRead(entry);
    },

    removeUnread: (id: string) => setEntries(getState().entries.filter((entry) => entry.id !== id)),

    readGuildUnreads: async (guildId: string) => {
      setEntries(getState().entries.filter((entry) => entry.guildId !== guildId));
      await readStates.markGuildsRead([guildId]);
    },

    readAllUnreads: async () => {
      const { entries } = getState();
      const [events, channels] = [true, false].map((is) => entries.filter(({ type }) => (type === 'events') === is));

      setEntries([]);

      await readStates.markChannelsRead(
        channels.map(({ id }) => id),
        events.map(({ id }) => id),
      );
    },

    /** Makes the last one that was marked as read unread again. Gives back its id. */
    undoReadUnread: async () => {
      const entry = undoStack.pop();

      if (!entry) {
        return undefined;
      }

      const entries = [...getState().entries.filter(({ id }) => id !== entry.id), entry];

      setEntries(entries.sort((a, b) => a.position - b.position));

      await (entry.type === 'events'
        ? readStates.markEventsRead(entry.id, entry.lastReadId)
        : readStates.markUnreadAfter(entry.id, entry.lastReadId, entry.mentionCount));

      return entry.id;
    },

    /** Hides what's in an entry. It's kept until the user opens it again. */
    toggleUnread: (entry: UnreadEntry) => {
      change(entry.id, { isCollapsed: !entry.isCollapsed });
      saveCollapsed(entry, !entry.isCollapsed);

      if (entry.isCollapsed && !entry.isLoaded) {
        void loadMore();
      }
    },
  };
};
