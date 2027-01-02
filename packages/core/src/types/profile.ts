import type { ProfileWidget } from './profileWidget';
import type { User } from './user';
import type { ProfileReadState, WishlistSettings } from './wishlist';

export interface ProfileMetadata {
  /** Only on the one for a server. */
  guild_id?: string;

  bio?: string | null;
  pronouns?: string | null;
  accent_color?: number | null;
  banner?: string | null;
  theme_colors?: [primary: number, accent: number] | null;
  popout_animation_particle_type?: string | null;

  /** A profile effect or a frame. */
  collectibles?: { sku_id: string; type: number; expires_at?: string | null }[] | null;
}

export interface ProfileBadge {
  id: string;
  description: string;
  icon: string;
  link?: string;

  /** Isn't from Discord: takes the place of `icon`, for badges that aren't saved on the profile yet. */
  iconUrl?: string;
}

/** What opening someone's profile loads. Only what this client uses itself is typed. */
export interface Profile {
  user: User;
  user_profile?: ProfileMetadata | null;
  badges?: ProfileBadge[];

  mutual_guilds?: { id: string; nick: string | null }[];
  mutual_friends?: User[];
  mutual_friends_count?: number;

  /** For the server that was asked for. */
  guild_member_profile?: ProfileMetadata | null;

  guild_badges?: ProfileBadge[];

  /** In the order they chose. Read them with `readWidgets`, because there can be ones this client doesn't know. */
  widgets?: ProfileWidget[] | null;

  /** By the id of the wishlist. So far everyone has one at most, see `getWishlistId`. */
  wishlist_settings?: Record<string, WishlistSettings> | null;

  /** Only on the profiles of others. */
  profile_read_state?: ProfileReadState | null;

  /** Only on the profiles of apps. */
  application?: { id: string };

  [name: string]: unknown;
}
