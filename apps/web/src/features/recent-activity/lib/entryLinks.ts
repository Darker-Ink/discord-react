import { ListenedMediaType, RecentActivityType, type RecentActivityEntry } from '@discord/core';

const SPOTIFY = 'https://open.spotify.com';

const getSpotifyLink = (type: string, id: string | undefined) => {
  return id ? `${SPOTIFY}/${type}/${encodeURIComponent(id)}` : undefined;
};

export interface EntryLinks {
  title?: string;
  subtitle?: string;
  image?: string;
}

/** Where the texts and the picture of an entry lead to: the song and its artist, or the show. */
export const getEntryLinks = (entry: RecentActivityEntry): EntryLinks => {
  if (entry.content_type === RecentActivityType.WatchedMedia) {
    const link = entry.extra.url || undefined;

    return { title: link, subtitle: link, image: link };
  }

  if (entry.content_type !== RecentActivityType.ListenedSession) {
    return {};
  }

  const media = entry.extra.entries[0]?.media;
  const isPodcast = media?.media_type === ListenedMediaType.Podcast;
  const parent = getSpotifyLink(isPodcast ? 'show' : 'album', media?.external_parent_id);

  return {
    title: getSpotifyLink(isPodcast ? 'episode' : 'track', media?.external_id),
    subtitle: isPodcast ? parent : getSpotifyLink('artist', media?.artists?.[0]?.external_id),
    image: parent,
  };
};
