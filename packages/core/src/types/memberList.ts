/** People who are online or offline without a role that's shown separately. */
export const MemberGroupId = {
  Online: 'online',
  Offline: 'offline',
} as const;

export interface MemberListGroup {
  /** A role's id or one of `MemberGroupId`. */
  id: string;

  count: number;
}

/** A server's member list. Channels that the same people can see share one. */
export interface MemberList {
  groups: MemberListGroup[];

  /**
   * User ids in the order they're shown. The rows of group headers are null. Rows that weren't loaded are missing, and
   * so is everything after the last one that was.
   */
  rows: (string | null | undefined)[];
}
