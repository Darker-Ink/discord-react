import { isEqual, type RoleRequirement, type RoleRequirements } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { createDraft } from '@/features/server-settings/lib/draft';
import { client } from '@/shared/lib/client';

/** What the server has, by role id. Only of roles that were opened. */
export const savedLinksStore = createStore<Record<string, RoleRequirements>>(() => ({}));

/** By role id. */
export const roleLinksDraft = createDraft<Record<string, RoleRequirements>>();

/** The server says null for what we leave out. */
const withoutNulls = (requirement: RoleRequirement) => {
  return Object.fromEntries(Object.entries(requirement).filter(([, value]) => value !== null)) as RoleRequirement & {};
};

const keepSaved = (roleId: string, requirements: RoleRequirements) => {
  savedLinksStore.setState({ [roleId]: requirements.map((list) => list.map(withoutNulls)) });
};

export const loadRoleLinks = async (guildId: string, roleId: string) => {
  try {
    keepSaved(roleId, await client.roles.getRequirements(guildId, roleId));
  } catch {
    // It looks like a role without links then.
  }
};

/** Saves what changed, role by role. */
export const saveRoleLinks = async (guildId: string, changes: Partial<Record<string, RoleRequirements>>) => {
  const saved = savedLinksStore.getState();

  for (const [roleId, requirements = []] of Object.entries(changes)) {
    if (!isEqual(requirements, saved[roleId] ?? [])) {
      keepSaved(roleId, await client.roles.setRequirements(guildId, roleId, requirements));
    }
  }
};

/** Whether someone needs all of the accounts, or one of them. */
export type LinkMode = 'all' | 'any';

const getGroupKey = ({ connection_type: type, application_id: appId }: RoleRequirement) => `${type}:${appId ?? ''}`;

/** The rules of each account that's needed. */
export const groupLinks = (links: RoleRequirement[]) => [...Map.groupBy(links, getGroupKey).values()];

export const readLinks = (requirements: RoleRequirements): { mode: LinkMode; links: RoleRequirement[] } => {
  return requirements.length > 1
    ? { mode: 'any', links: requirements.flat() }
    : { mode: 'all', links: requirements[0] ?? [] };
};

export const toRequirements = (links: RoleRequirement[], mode: LinkMode): RoleRequirements => {
  if (mode === 'any') {
    return groupLinks(links);
  }

  return links.length > 0 ? [links] : [];
};

/** Asks only for the account itself. */
const isBare = (link: RoleRequirement) => link.connection_metadata_field === undefined;

const toBare = ({ connection_type, application_id }: RoleRequirement): RoleRequirement => {
  return application_id ? { connection_type, application_id } : { connection_type };
};

/** Every account stays needed when its last rule is switched off, so each has one link without a rule. */
const withBareLinks = (links: RoleRequirement[]) => [
  ...links,
  ...groupLinks(links).flatMap((group) => (group.some(isBare) ? [] : [toBare(group[0]!)])),
];

export const addLink = (links: RoleRequirement[], link: RoleRequirement) => [...links, link];

export const removeAccount = (links: RoleRequirement[], account: RoleRequirement) => {
  return links.filter((link) => getGroupKey(link) !== getGroupKey(account));
};

/** Sets, changes or takes away (null) the rule about one field of an account. */
export const setLinkRule = (
  links: RoleRequirement[],
  account: RoleRequirement,
  field: string,
  rule: { operator: number; value: string } | null,
) => {
  const all = withBareLinks(links);

  const isSame = (link: RoleRequirement) => {
    return getGroupKey(link) === getGroupKey(account) && link.connection_metadata_field === field;
  };

  if (!rule) {
    return all.filter((link) => !isSame(link));
  }

  const next = { ...toBare(account), connection_metadata_field: field, ...rule };

  return all.some(isSame) ? all.map((link) => (isSame(link) ? next : link)) : [...all, next];
};
