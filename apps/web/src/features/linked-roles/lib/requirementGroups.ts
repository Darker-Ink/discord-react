import type { CheckedRequirement } from '@discord/core';

/** For accounts in a game, which go with an account that's connected already. */
export const GAME_ACCOUNT = 'application_identity';

/** Everything that's asked of one account. */
export interface RequirementGroup {
  key: string;
  isMet: boolean;

  /** Any of them, for what they have in common. */
  first: CheckedRequirement;

  /** What the account needs apart from being connected. */
  rules: CheckedRequirement[];
}

const getKey = ({ connection_type: type, application_id: appId }: CheckedRequirement) =>
  appId ? `${type}:${appId}` : type;

/** What's still missing comes first. */
export const groupRequirements = (requirements: CheckedRequirement[][]): RequirementGroup[] => {
  const groups = [...Map.groupBy(requirements.flat(), getKey)].flatMap(([key, all]): RequirementGroup[] =>
    all[0]
      ? [
          {
            key,
            isMet: all.every(({ result }) => result),
            first: all.find(({ application }) => application) ?? all[0],
            rules: all.filter(({ operator }) => typeof operator === 'number'),
          },
        ]
      : [],
  );

  return groups.toSorted((a, b) => Number(a.isMet) - Number(b.isMet));
};

/** Accounts of services can be changed in the settings. Accounts of apps aren't there. */
export const needsService = (requirements: CheckedRequirement[][] | undefined) => {
  return requirements?.flat().some(({ application_id: appId }) => !appId) ?? false;
};
