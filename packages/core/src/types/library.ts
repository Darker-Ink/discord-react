import type { APIEntitlement } from 'discord-api-types/v10';

/** The right to play something. */
export interface Entitlement extends APIEntitlement {
  /** The versions of the game that it's for. Without any, it's the normal one. */
  branches?: string[];

  /** Who gave it. */
  gifter_user_id?: string | null;

  /** What it came with. Months of Nitro have one. */
  parent_id?: string | null;

  /** The Nitro that it's for. */
  subscription_plan?: { id: string; name: string; interval: number; interval_count: number } | null;
}

/** A game in the user's library. Each version of a game is its own entry. */
export interface LibraryEntry {
  application: { id: string; name: string; icon?: string | null };

  /** The same as the app's id for the normal version. */
  branch_id: string;

  /** Only for other versions, like a beta. */
  branch?: { id: string; name: string | null } | null;

  sku_id: string;

  sku: {
    id: string;
    type: number;
    preorder_release_at?: string | null;
    preorder_approximate_release_date?: string | null;
  };

  entitlements?: Entitlement[];

  /** See `LibraryFlags`. */
  flags: number;

  created_at: string;
}
