import type { ActionContext } from './context';

/** The app says here what the user is looking at. That's what makes messages read, and what doesn't have to notify. */
export const createViewActions = ({ dispatcher, stores }: ActionContext) => ({
  /** Whether the window is in front and the user is there. Report it from the start, or nothing gets read. */
  setFocused: (isFocused: boolean) => dispatcher.dispatch('WINDOW_FOCUS_CHANGE', { isFocused }),

  /**
   * Call it when the messages of a channel, or the posts of a forum, are on the screen. Returns what to call when they
   * aren't anymore. Messages are read when `messages.setAtBottom` says that the newest one is in view too.
   */
  open: (channelId: string) => {
    dispatcher.dispatch('CHANNEL_OPEN', { channelId });

    return () => dispatcher.dispatch('CHANNEL_CLOSE', { channelId });
  },

  /** Call it when something lies over the messages of an open channel, and when it doesn't anymore. */
  setCovered: (channelId: string, isCovered: boolean) => {
    dispatcher.dispatch('CHANNEL_COVER_CHANGE', { channelId, isCovered });
  },

  /** Shows a server the way someone with these roles sees it. Null goes back to what the user really can do. */
  viewAsRoles: (guildId: string, roleIds: string[] | null) => {
    if (!roleIds && stores.viewedRoles.getState().newMembers[guildId]) {
      dispatcher.dispatch('NEW_MEMBER_VIEW_STOP', { guildId });
    } else {
      dispatcher.dispatch('VIEWED_ROLES_CHANGE', { guildId, roleIds });
    }
  },
});
