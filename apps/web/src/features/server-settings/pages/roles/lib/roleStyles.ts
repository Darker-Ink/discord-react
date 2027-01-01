import { GuildFeature, hasGuildFeature, type Guild, type Role } from '@discord/core';
import { t } from '@discord/i18n';
import { changeRole } from './rolesDraft';

export type RoleStyleKey = 'solid' | 'gradient' | 'holographic';

type RoleColors = Role['colors'];

/** What roles without a color look like. */
export const DEFAULT_COLOR = 0x99aab5;

export const ROLE_STYLES: { key: RoleStyleKey; label: typeof t.ROLE_STYLE_SOLID; colors: RoleColors }[] = [
  {
    key: 'solid',
    label: t.ROLE_STYLE_SOLID,
    colors: { primary_color: DEFAULT_COLOR, secondary_color: null, tertiary_color: null },
  },
  {
    key: 'gradient',
    label: t.ROLE_STYLE_GRADIENT,
    colors: { primary_color: 0x9e6bff, secondary_color: 0x9fc1ff, tertiary_color: null },
  },
  {
    key: 'holographic',
    label: t.ROLE_STYLE_HOLOGRAPHIC,
    colors: { primary_color: 0xa9c9ff, secondary_color: 0xffbbec, tertiary_color: 0xffc3a0 },
  },
];

export const GRADIENTS = [
  { name: 'fire', colors: [0xaa3b3b, 0xff4848] },
  { name: 'golddust', colors: [0xd4843d, 0xffde90] },
  { name: 'emerald', colors: [0x369876, 0x71ff9e] },
  { name: 'diamond', colors: [0x4cadd0, 0xb2f9ff] },
  { name: 'blurple', colors: [0x9e6bff, 0x9fc1ff] },
  { name: 'cupid', colors: [0xff5dd6, 0xff9cbf] },
  { name: 'rosegold', colors: [0x907575, 0xffcec6] },
  { name: 'desert', colors: [0x9b8666, 0xffe1b4] },
  { name: 'moss', colors: [0x749472, 0xb3e1b9] },
  { name: 'platinum', colors: [0x8799ae, 0xf1f7ff] },
  { name: 'plum', colors: [0x826bc2, 0xb7a7f1] },
  { name: 'rose', colors: [0x965f7f, 0xffaadc] },
];

/** Gradients are something that servers get with boosts. */
export const hasRoleStyles = (guild: Guild) => hasGuildFeature(guild, GuildFeature.EnhancedRoleColors);

export const getRoleStyle = (guild: Guild, { colors }: Role): RoleStyleKey => {
  if (!hasRoleStyles(guild) || !colors?.secondary_color) {
    return 'solid';
  }

  return colors.tertiary_color ? 'holographic' : 'gradient';
};

export const setRoleColors = (role: Role, colors: RoleColors) => {
  changeRole(role, { color: colors.primary_color, colors });
};

/** Null is no color of its own. */
export const setRoleColor = (role: Role, color: number | null) => {
  setRoleColors(role, { primary_color: color ?? 0, secondary_color: null, tertiary_color: null });
};
