export type SpotifyItemType = 'track' | 'artist' | 'album' | 'playlist' | 'episode' | 'show';

export interface SpotifyTrack {
  id: string;
  name: string;
  type: 'track' | 'episode';

  /** In milliseconds. */
  duration: number;

  /** The show, for an episode of a podcast. */
  album: { id: string; name: string; type: string; imageUrl?: string };

  artists: { id: string; name: string }[];

  /** A file of their own, which nobody else can play. */
  isLocal: boolean;
}

export interface SpotifyDevice {
  id: string;
  is_active: boolean;

  /** It can't be told what to play. */
  is_restricted: boolean;

  name: string;

  /** Like `Computer` or `Smartphone`. */
  type: string;
}

/** What the track is played from. */
export interface SpotifyContext {
  uri: string;
  type: string;
  href?: string;
  public?: boolean | null;
}

export interface SpotifyPlaying {
  track: SpotifyTrack;

  /** When it would have started without a pause. */
  startTime: number;

  context: SpotifyContext | null;
  isRepeating: boolean;
}

/** Someone that the user listens along with. */
export interface SpotifyHost {
  userId: string;
  partyId: string;
  trackId: string;
  startTime: number;
}
