import type { RecentActivityType } from '@core/constants';

/** More about an entry. Which field is there depends on `type`, one of `ActivityTrait`. */
export interface RecentActivityTrait {
  type: number;
  first_time?: boolean;
  duration_seconds?: number;
  is_live?: boolean;
  range?: number;
  resurrected_last_played?: string;
  marathon?: boolean;
  streak_count_days?: number;
  trending?: number;
  count?: number;
}

/** A song, a podcast or the like. */
export interface ListenedMedia {
  provider: number;
  media_type?: number;
  title: string;
  parent_title?: string;
  image_url?: string;
  artists?: { name: string; external_id?: string }[];
  external_id?: string;
  external_parent_id?: string;
}

interface BaseEntry {
  id: string;
  author_id: string;
  traits: RecentActivityTrait[];
  started_at?: string | null;
  ended_at?: string | null;
  expires_at?: string | null;
}

export interface GameEntry extends BaseEntry {
  content_type: typeof RecentActivityType.PlayedGame | typeof RecentActivityType.TopGame;

  extra: {
    game_name: string;
    application_id?: string;

    /** One of `GamePlatform`. */
    platform?: number;
  };
}

export interface ListeningEntry extends BaseEntry {
  content_type: typeof RecentActivityType.ListenedSession;

  /** The last ones of the session, newest first. */
  extra: { entries: { media: ListenedMedia; repeat_count?: number }[]; last_update?: string };
}

export interface WatchedEntry extends BaseEntry {
  content_type: typeof RecentActivityType.WatchedMedia;

  extra: {
    application_id?: string;
    media_title?: string;
    media_subtitle?: string;
    url?: string;
    media_assets_large_image?: string;
    media_assets_large_text?: string;
    media_assets_small_image?: string;
    media_assets_small_text?: string;
  };
}

export interface LaunchedActivityEntry extends BaseEntry {
  content_type: typeof RecentActivityType.LaunchedActivity;
  extra: { application_id: string; activity_name: string };
}

/** Something that someone did in the last weeks, for their profile. */
export type RecentActivityEntry = GameEntry | ListeningEntry | WatchedEntry | LaunchedActivityEntry;
