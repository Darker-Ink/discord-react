interface InParty {
  party?: { id?: string | null } | null;
}

/** Whether someone plays or listens together with the people of a party. */
export const isInParty = (activities: InParty[] | null | undefined, partyId: string | null | undefined) =>
  Boolean(partyId) && (activities?.some(({ party }) => party?.id === partyId) ?? false);
