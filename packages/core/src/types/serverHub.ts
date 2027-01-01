import type { ServerHubStatus, ServerHubWidgetType } from '@core/constants';

export interface ServerHubSettings {
  enabled: boolean;
  publish_status: ServerHubStatus;
}

export interface WidgetPosition {
  /** 0 is the left one, 1 the right one. */
  column: number;

  order: number;
}

export interface ImageTextConfig {
  type: typeof ServerHubWidgetType.ImageText;
  title: string | null;
  text: string | null;
  image_hash: string | null;

  /** A new picture as a data URI, or null to remove it. Only in drafts. */
  image?: string | null;
}

export interface PlainWidgetConfig {
  type: Exclude<ServerHubWidgetType, typeof ServerHubWidgetType.ImageText>;
}

export type WidgetConfig = ImageTextConfig | PlainWidgetConfig;

export interface ServerHubWidget {
  /** See `isNewHubWidget` for ones that aren't saved yet. */
  id: string;

  type: ServerHubWidgetType;
  position: WidgetPosition;
  config: WidgetConfig;
  default_title?: string | null;

  /** What it shows has to be loaded with `serverHubs.loadWidgets`. */
  requires_hydration: boolean;

  /** The server needs more boosts for it. */
  locked?: boolean;
}

export interface ServerHub {
  guild_id: string;

  /** Where the whiteboard runs. */
  channel_id?: string | null;

  header: { custom_banner_hash: string | null };
  widgets: ServerHubWidget[];

  /** Nobody set it up yet. Discord doesn't send this, it answers 404 then. */
  isNew?: boolean;
}

/** A kind of widget that can be added. */
export interface CatalogWidget {
  type: ServerHubWidgetType;
  name: string;
  assets: { catalog_image_static_url?: string | null; catalog_image_animated_url?: string | null };
  max_instances: number;
  locked?: boolean;

  /** In boosts. */
  boost_price?: number | null;

  powerup_sku_id?: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: string;

  /** What it means depends on the stat, see `LeaderboardStat`. */
  value: number;

  time_played_seconds?: number;

  /** The games, the newest first. Only some of them when there are many. */
  application_ids: string[];

  application_count: number;
}

export interface LeaderboardData {
  stat: number;
  next_stat: number;

  /** In seconds. */
  week_start_ts: number;

  /** The last day that's counted in. */
  day_pt?: string | null;

  computed_at?: string | null;
  entries: LeaderboardEntry[];
}

export interface PopularGamesData {
  games: { application_id: string; user_ids: string[]; total_users: number }[];
  user_ids: string[];
  total_users: number;
  total_games: number;
}

/** On Spotify, like the artists. */
export interface PopularTrack {
  track_external_id: string;
  track_title?: string | null;
  artist_name?: string | null;
  cover_art_hash?: string | null;
}

export interface PopularMusicData {
  ranked_songs: (PopularTrack & { plays: number })[];
  ranked_artists: { artist_external_id: string; artist_name?: string | null; artist_image_hash?: string | null }[];

  top_listeners: {
    user_id: string;
    tracks?: PopularTrack[] | null;
    latest_track_external_id?: string | null;
    latest_track_title?: string | null;
    latest_artist_name?: string | null;
    latest_cover_art_hash?: string | null;
  }[];
}

/** What a widget shows. Which one it is follows from the type of the widget. */
export type WidgetData = LeaderboardData | PopularGamesData | PopularMusicData;

/** What can be changed in a hub. */
export interface ServerHubContent {
  /** A new picture as a data URI, or null to remove it. Missing when it stays. */
  banner?: string | null;

  widgets: ServerHubWidget[];
}

/** A hub while the user edits it. */
export interface ServerHubDraft {
  initial: ServerHubContent;
  current: ServerHubContent;
  isSaving: boolean;

  /** Why it couldn't be saved. */
  error?: unknown;
}

/** What a message with `SERVER_HUB_MESSAGE_TYPE` is about. Only one of them is there. */
export interface ServerHubNews {
  leaderboard?: {
    /** 1 when a week ended, 2 when one started, 3 when someone took the lead. */
    event: number;

    /** See `LeaderboardStat`. */
    stat: number;

    user_id: string;

    /** Who led before, or the second of the week. */
    secondary_user_id?: string | null;

    value: number;
    secondary_value?: number | null;
  } | null;

  music?: {
    /** 1 for a new top song, 2 for an artist, 3 for a listener. */
    event: number;

    track_title?: string | null;
    artist_name?: string | null;
    user_id?: string | null;
  } | null;

  whiteboard_busy?: { connected_user_count: number; sampled_user_ids: string[] } | null;
}
