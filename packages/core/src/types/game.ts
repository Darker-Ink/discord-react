/** A picture of a game. The value is the hash of one on Discord's CDN, or a whole address. */
export interface GameMedia {
  type: 'hash' | 'url';
  value: string;
}

/** How old someone has to be for a game, from different sources. Only what this client reads is typed. */
export interface GameClassification {
  /** Flags of what's in it, as a number in a string. */
  discord_classifications?: string | null;

  developer_age_restricted?: boolean;

  agency_ratings?: {
    esrb?: { rating: number } | null;
    gop?: { classification: number } | null;
    igdb?: { themes?: number[] | null } | null;
  } | null;
}

/** A game as Discord's game pages and widgets show it. Only what this client uses itself is typed. */
export interface Game {
  id: string;
  name: string;
  aliases?: string[];
  description?: string;
  summary_localized?: string | null;
  first_release_date?: string | null;
  platform_availability?: string[];

  media?: {
    icon?: GameMedia | null;
    cover?: GameMedia | null;
    banner?: GameMedia | null;
    artwork?: GameMedia[];
  } | null;

  content_classification?: GameClassification | null;

  /** Apps that belong to it. The official one is where its widget and server are from. */
  linked_applications?: { id: string; type: number }[];

  [name: string]: unknown;
}

/** What searching for a game by name gives. */
export interface GameSearchResult {
  id: string;
  name: string;
  icon?: GameMedia | null;
  platform_availability?: string[];
}
