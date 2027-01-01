import type { Activity } from '@discord/core';
import type { SpotifyLinkTarget } from 'discord-mana';
import { client } from '@/shared/lib/client';

const WEBSITE = 'https://open.spotify.com';

/** Like the links that Discord makes. */
const SOURCE = new URLSearchParams({ utm_source: 'discord', utm_medium: 'desktop' });

const getWebLink = (type: string, id: string) => `${WEBSITE}/${type}/${encodeURIComponent(id)}?${SOURCE}`;

const isInstalled = () => client.stores.spotify.getState().isInstalled;

export const openTrack = ({ sync_id: id, metadata }: Activity) => {
  const type = (metadata as { type?: string } | undefined)?.type ?? 'track';

  if (!id) {
    return;
  }

  if (isInstalled()) {
    window.desktop?.spotify.open(`spotify:${type}:${id}`);
  } else {
    window.open(getWebLink(type, id), '_blank', 'noopener,noreferrer');
  }
};

const findTarget = async ({ type, artistIndex = 0, user }: SpotifyLinkTarget, activity: Activity) => {
  const metadata = await client.spotify.loadMetadata(user.id, activity);

  if (type === 'artist') {
    return { type: 'artist', id: metadata.artist_ids?.[artistIndex] };
  }

  return { type: metadata.type === 'episode' ? 'show' : 'album', id: metadata.album_id };
};

/** Opens what was clicked on someone's music. Only Discord knows the ids of the album and the artists. */
export const openOnSpotify = async (target: SpotifyLinkTarget) => {
  const activity = target.activity as Activity;

  if (target.type === 'track') {
    openTrack(activity);

    return;
  }

  // Browsers only open a tab right after the click.
  const tab = isInstalled() ? null : window.open('', '_blank');

  try {
    const { type, id } = await findTarget(target, activity);

    if (!id) {
      tab?.close();
    } else if (tab) {
      tab.opener = null;
      tab.location.href = getWebLink(type, id);
    } else {
      window.desktop?.spotify.open(`spotify:${type}:${id}`);
    }
  } catch {
    tab?.close();
  }
};
