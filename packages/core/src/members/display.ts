import { GuildFeature } from '@core/constants';
import { getDisplayName } from '@core/lib';
import type { Guild, Member, Role, User } from '@core/types';
import { getMemberRoles } from './roles';

/** As hex colors. */
export interface RoleGradient {
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string | null;
}

/** How someone looks in a server. */
export interface MemberDisplay {
  name: string;

  avatar: {
    hash: string | null;

    /** They have another avatar in this server, so its address is another one too. */
    isFromGuild: boolean;
  };

  /** Null for the normal color. */
  colorString: string | null;

  /** Only in servers that can have them. */
  colorStrings: RoleGradient | null;

  colorRoleName?: string;
  iconRole?: Role;

  /** When they started to boost the server. */
  boostingSince: string | null;

  /** They see less until they accepted the rules. */
  isPending: boolean;
}

/** Roles with a gradient can start at black, which stands for having no color. */
const DEFAULT_COLOR = 0x99aab5;

const toHex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

const getGradient = ({ features }: Guild, role: Role | undefined): RoleGradient | null => {
  const { primary_color: primary = 0, secondary_color: secondary, tertiary_color: tertiary } = role?.colors ?? {};

  if (typeof secondary !== 'number' || !features.includes(GuildFeature.EnhancedRoleColors)) {
    return null;
  }

  return {
    primaryColor: toHex(primary || DEFAULT_COLOR),
    secondaryColor: toHex(secondary),
    tertiaryColor: typeof tertiary === 'number' ? toHex(tertiary) : null,
  };
};

const cache = new WeakMap<Member, { guild: Guild; user: User; display: MemberDisplay }>();

/** Stays the same object until the server, the user or the member changes. */
export const getMemberDisplay = (guild: Guild, user: User, member: Member | undefined): MemberDisplay => {
  const cached = member && cache.get(member);

  if (cached?.guild === guild && cached.user === user) {
    return cached.display;
  }

  const { color: colorRole, icon: iconRole } = getMemberRoles(guild, member);

  const display: MemberDisplay = {
    name: getDisplayName(user, member),
    avatar: { hash: member?.avatar ?? user.avatar, isFromGuild: Boolean(member?.avatar) },
    colorString: colorRole ? toHex(colorRole.color) : null,
    colorStrings: getGradient(guild, colorRole),
    colorRoleName: colorRole?.name,
    iconRole,
    boostingSince: member?.premium_since ?? null,
    isPending: member?.pending ?? false,
  };

  if (member) {
    cache.set(member, { guild, user, display });
  }

  return display;
};
