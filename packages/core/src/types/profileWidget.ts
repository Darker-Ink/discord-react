import type { APIApplication } from 'discord-api-types/v10';
import type { GameWidgetType, ProfileWidgetType } from '@core/constants';

export interface WidgetGame {
  game_id: string;

  /** Why it's their favorite. Only the favorite game shows it. */
  comment?: string | null;

  /** Values of `GAME_TAGS`, and maybe older ones. */
  tags?: string[] | null;
}

/** A recording from a game. Making these is an experiment, so this client only keeps the ones that are there. */
export interface WidgetClip {
  id?: string | null;
  file_id?: string | null;
  local_clip_id?: string | null;
  game_id: string;
  title?: string | null;
  clip_events_timeline?: unknown;
  video_url?: string;
  thumbnail_url?: string;
}

export interface GamesWidgetData {
  type: GameWidgetType;
  games: WidgetGame[];
}

export interface ApplicationWidgetData {
  type: typeof ProfileWidgetType.Application;
  application_id: string;
}

export interface ClipsWidgetData {
  type: typeof ProfileWidgetType.Clips;
  clips: WidgetClip[];
}

/** A card on the board of someone's profile. */
export interface ProfileWidget {
  /** Missing until it's saved. */
  id?: string;

  updated_at?: string;
  data: GamesWidgetData | ApplicationWidgetData | ClipsWidgetData;
}

/** Where a field of an app's widget gets its value. */
export interface ApplicationWidgetField {
  /** With `data` the value is a key of what the app knows of the user, with `application_asset` one of its pictures. */
  value_type: 'data' | 'custom_string' | 'application_asset' | 'application_localized_string';

  presentation_type: 'text' | 'number' | 'image' | 'duration';
  value: string;
  fallback?: ApplicationWidgetField | null;
}

export interface ApplicationWidgetSurface {
  /** Like `widget_top_hero`. */
  layout: string;

  components: Record<string, { fields: Record<string, ApplicationWidgetField> }>;
}

export type ApplicationWidgetSurfaceName =
  'widget_top' | 'widget_bottom' | 'add_widget_preview' | 'mini_profile' | 'activity_accessory';

/** How an app's widget looks. Who has it on their profile fills it with their own data. */
export interface ApplicationWidgetConfig {
  config_id: string;
  application_id: string;
  application?: APIApplication;
  display_name?: string;
  status: 'published' | 'draft';
  surfaces?: Partial<Record<ApplicationWidgetSurfaceName, ApplicationWidgetSurface>> | null;

  /** The pictures that its fields name. */
  resolved_assets?: {
    key: string;
    asset_id: string;
    metadata: { width: number; height: number; is_animated?: boolean };
    updated_at?: string;
  }[];
}

export interface IdentityMedia {
  url: string;
  proxy_url: string;
  width: number;
  height: number;
  loading_state?: number;
}

/** Someone's account in an app or a game, with what's shown in its widget. */
export interface ApplicationIdentity {
  application_id: string;
  provider_issued_user_id?: string;

  profile?: {
    username?: string | null;

    /** Shows as a connection on the profile. */
    connection_visible?: boolean;

    metadata?: string | null;

    data?: {
      primary?: Record<string, string | number | IdentityMedia> | null;

      /** `type` is 1 for text, 2 for a number and 3 for a picture. */
      dynamic?: { type: 1 | 2 | 3; name: string; value: string | number | IdentityMedia }[] | null;
    } | null;
  } | null;
}
