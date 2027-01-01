/** Everything that's set has to fit, except for the flags: one of them is enough. Times are in milliseconds. */
export interface MemberFilters {
  /** Parts of names, or ids, with commas in between. */
  query: string;

  /** People who have all of them. */
  roleIds: string[];

  joinedAfter: number | null;
  joinedBefore: number | null;

  /** When they made their account. */
  registeredAfter: number | null;

  registeredBefore: number | null;

  /** One of `JoinSource`. */
  joinSource: number | null;

  inviteCode: string | null;
  hasUnusualMessages: boolean;
  isTimedOut: boolean;
  isSuspectedSpammer: boolean;

  /** AutoMod doesn't allow their name. */
  isQuarantined: boolean;
}

/** `indexing` is when Discord gets the server ready to be searched, which takes a while the first time. */
export type MemberSearchStatus = 'loading' | 'indexing' | 'ready' | 'failed';

/** The members page of a server's settings. */
export interface MemberSearch {
  filters: MemberFilters;

  /** One of `MemberSort`. */
  sort: number;

  /** Starts at 1. */
  page: number;

  pageSize: number;
  status: MemberSearchStatus;

  /** What's loaded of the results, in order. The users and members are in their stores. */
  userIds: string[];

  /** How many results there are. */
  total: number;

  /** People who joined since, newest first. They aren't in the results yet. */
  newUserIds: string[];
}

/** How someone came to a server. Only people who manage it can see that. */
export interface MemberOrigin {
  user_id: string;

  /** One of `JoinSource`. */
  join_source_type?: number | null;

  source_invite_code?: string | null;
  inviter_id?: string | null;

  /** Like `twitch`. */
  integration_type?: string | null;

  join_source_application_id?: string | null;
  join_source_channel_id?: string | null;
}
