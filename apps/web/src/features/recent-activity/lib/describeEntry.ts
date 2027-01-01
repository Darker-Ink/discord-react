import { ListenedMediaType, RecentActivityType, type RecentActivityEntry } from '@discord/core';
import { intl, t } from '@discord/i18n';

interface EntryText {
  title: string;
  subtitle?: string;
}

export const describeEntry = (entry: RecentActivityEntry): EntryText => {
  switch (entry.content_type) {
    case RecentActivityType.WatchedMedia:
      return { title: entry.extra.media_title ?? '', subtitle: entry.extra.media_subtitle };

    case RecentActivityType.LaunchedActivity:
      return { title: entry.extra.activity_name };

    case RecentActivityType.ListenedSession: {
      const media = entry.extra.entries[0]?.media;
      const isPodcast = media?.media_type === ListenedMediaType.Podcast;

      return { title: media?.title ?? '', subtitle: isPodcast ? media.parent_title : media?.artists?.[0]?.name };
    }

    default:
      return { title: entry.extra.game_name };
  }
};

/** What the button says that makes Discord forget it. */
export const getClearLabel = ({ content_type: type }: RecentActivityEntry) => {
  if (type === RecentActivityType.PlayedGame || type === RecentActivityType.TopGame) {
    return intl.string(t.USER_ACTIVITY_CLEAR_GAME_HISTORY);
  }

  if (type === RecentActivityType.WatchedMedia) {
    return intl.string(t.USER_ACTIVITY_CLEAR_WATCH_HISTORY);
  }

  if (type === RecentActivityType.ListenedSession) {
    return intl.string(t.USER_ACTIVITY_CLEAR_LISTENING_HISTORY);
  }

  return intl.string(t.USER_ACTIVITY_CLEAR_ACTIVITY_HISTORY);
};
