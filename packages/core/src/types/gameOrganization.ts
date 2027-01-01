/** A group of players in a game, like a guild or clan, that a server is linked to. */
export interface GameOrganization {
  game_organization_id: string;
  application_id: string;
  guild_id: string | null;
  name: string;
  description?: string | null;
  icon_url?: string | null;
  member_count?: number;
  max_members?: number;
}

export interface LinkedGameOrganization {
  game_organization: GameOrganization;
  application: { id: string; name: string; icon?: string | null };

  application_config: {
    /** What the game calls it: `GUILD`, `ALLIANCE` or `CLAN`. */
    display_noun: string;

    character_mode: number;
  };

  game?: { id: string; name: string; icon?: { type: string; value: string } | null } | null;
}
