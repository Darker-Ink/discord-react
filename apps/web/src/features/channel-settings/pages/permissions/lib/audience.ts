import { getSortedRoles, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { UserFlags, type APIRole } from 'discord-api-types/v10';
import { getDisplayName, getUserTag, type Person } from '@/shared/lib/names';
import type { Overwrites } from './overwritesDraft';

/** In the order they're listed. */
export type AudienceKind = 'empty' | 'administrator' | 'role' | 'owner' | 'member';

export interface AudienceEntry {
  kind: AudienceKind;
  id: string;
  name: string;
  isFixed: boolean;
  role?: APIRole;

  person?: Person;
  tag?: string;
  isBot?: boolean;
  isVerifiedBot?: boolean;
}

const has = (permissions: string | undefined, wanted: bigint) => (BigInt(permissions ?? 0) & wanted) === wanted;

/** Roles that have all of the permissions from the channel, and admins. */
export const getRoleEntries = (guild: Guild, overwrites: Overwrites, permissions: bigint, countsServer = false) => {
  const entries = getSortedRoles(guild).flatMap((role): AudienceEntry[] => {
    const allow = overwrites[role.id]?.allow;
    const isAdmin = has(role.permissions, Permissions.Administrator);
    const hasInServer = countsServer && has(role.permissions, permissions);
    const hasInChannel = role.id !== guild.id && has(allow, permissions);
    const hasTogether = countsServer && has(String(BigInt(role.permissions) | BigInt(allow ?? 0)), permissions);

    return isAdmin || hasInChannel || hasTogether
      ? [
          {
            kind: isAdmin ? 'administrator' : 'role',
            id: role.id,
            name: role.name,
            isFixed: isAdmin || hasInServer,
            role,
          },
        ]
      : [];
  });

  if (entries.length === 0) {
    return [{ kind: 'empty', id: 'empty', name: intl.string(t.CHANNEL_PERMISSIONS_NO_ROLES), isFixed: true } as const];
  }

  return entries.toSorted((a, b) => Number(a.kind === 'role') - Number(b.kind === 'role'));
};

/** Members that have all of the permissions from the channel, and the owner of the server. */
export const getMemberEntries = (guild: Guild, people: Person[], overwrites: Overwrites, permissions: bigint) => {
  return people
    .filter(({ id }) => id === guild.owner_id || has(overwrites[id]?.allow, permissions))
    .map((person): AudienceEntry => {
      const isOwner = person.id === guild.owner_id;

      return {
        kind: isOwner ? 'owner' : 'member',
        id: person.id,
        name: getDisplayName(person),
        isFixed: isOwner,
        person,
        tag: getUserTag(person),
        isBot: person.bot,
        isVerifiedBot: ((person.public_flags ?? 0) & UserFlags.VerifiedBot) !== 0,
      };
    })
    .toSorted((a, b) => {
      const byKind = Number(b.kind === 'owner') - Number(a.kind === 'owner');

      return byKind || a.name.toLocaleLowerCase().localeCompare(b.name.toLocaleLowerCase());
    });
};
