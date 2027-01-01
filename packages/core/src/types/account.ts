/** A device that's logged in. */
export interface AuthSession {
  id_hash: string;
  approx_last_used_time: string;
  client_info: { os?: string | null; platform?: string | null; location?: string | null; ip?: string | null };
}

export interface SecurityKey {
  id: string;
  name: string;

  /** When it was used last. */
  last_used?: string | null;
}

/** A time that someone broke the rules, themselves or with a server of theirs. */
export interface Classification {
  /** Says when it was. */
  id: string;

  /** The rule, like "spam". */
  description: string;

  max_expiration_time: string | null;

  /** What Discord did about it. */
  actions?: { id: string; action_type: number; descriptions: string[] }[];

  /** About the rule. */
  explainer_link?: string;

  /** What they wrote, as messages. */
  flagged_content?: FlaggedMessage[];

  guild_metadata?: { name: string; member_type: number } | null;

  /** Whether they asked for a review. */
  appeal_status?: { status: number } | null;

  has_indefinite_suspension?: boolean;
}

export interface FlaggedMessage {
  type: string;
  id: string;
  content: string;
  attachments: { url: string; filename: string; flags?: number }[];
}

export interface AccountStanding {
  /** One of `StandingState`. */
  account_standing: { state: number };

  classifications: Classification[];
  guild_classifications?: Classification[];
  is_appeal_eligible?: boolean;
  username?: string;
}
