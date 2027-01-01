import type { SpotifyContext, SpotifyDevice, SpotifyTrack } from '@core/types';

interface RawImage {
  url: string;
}

interface RawCollection {
  id?: string;
  name?: string;
  type?: string;
  album_type?: string;
  images?: RawImage[];
}

interface RawTrack {
  type: string;
  id: string;
  name: string;
  duration_ms: number;
  is_local?: boolean;

  /** What the user picked, when Spotify plays another version where they are. */
  linked_from?: { id?: string } | null;

  album?: RawCollection;
  artists?: { id?: string | null; name?: string | null }[];

  /** Of an episode. */
  show?: RawCollection;
}

/** The answer of Spotify's `/me/player`, and what its events have. */
export interface SpotifyPlayer {
  device?: SpotifyDevice | null;
  progress_ms?: number | null;
  is_playing: boolean;
  repeat_state: string;
  item?: RawTrack | null;
  context?: SpotifyContext | null;
}

const toAlbum = ({ id = '', name = '', images = [] }: RawCollection = {}, type: string) => ({
  id,
  name,
  type,
  imageUrl: images[0]?.url,
});

/** Undefined for advertisements and what else isn't a track. */
export const readTrack = ({ item }: SpotifyPlayer): SpotifyTrack | undefined => {
  if (item?.type === 'track') {
    return {
      id: item.linked_from?.id ?? item.id,
      name: item.name,
      type: 'track',
      duration: item.duration_ms,
      album: toAlbum(item.album, item.album?.type ?? 'album'),
      artists: (item.artists ?? []).flatMap(({ id, name }) => (id && name ? [{ id, name }] : [])),
      isLocal: item.is_local ?? false,
    };
  }

  return item?.type === 'episode'
    ? {
        id: item.id,
        name: item.name,
        type: 'episode',
        duration: item.duration_ms,
        album: toAlbum(item.show, 'show'),
        artists: [],
        isLocal: false,
      }
    : undefined;
};
