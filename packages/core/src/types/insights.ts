export interface GuildInsights {
  /** In the last week. People who opened a channel. */
  visitors: InsightValue;

  /** Visitors who wrote or talked. */
  communicators: InsightValue;

  newMembers: InsightValue;

  /** How many of the new members came back a week later, in percent. */
  retention: InsightValue;

  /** Why some of it is missing. */
  error?: unknown;
}

export interface InsightValue {
  /** Null when Discord doesn't say. */
  value: number | null;

  /** Since the week before, in percent. Null when there's nothing to compare it with. */
  change: number | null;
}
