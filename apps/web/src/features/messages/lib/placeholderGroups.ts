import type { MessagePlaceholderProps } from 'discord-mana';

type PlaceholderGroup = Pick<MessagePlaceholderProps, 'usernameWidth' | 'contentWidths' | 'attachment'>;

/** Made up, but always the same, so the height doesn't change while they're on the screen. */
const GROUPS: PlaceholderGroup[] = [
  { usernameWidth: 96, contentWidths: [260, 180] },
  { usernameWidth: 112, contentWidths: [310] },
  { usernameWidth: 84, contentWidths: [150, 290, 210] },
  { usernameWidth: 104, contentWidths: [220], attachment: { width: 320, height: 200 } },
  { usernameWidth: 92, contentWidths: [280, 130, 240, 190] },
  { usernameWidth: 118, contentWidths: [170, 300] },
  { usernameWidth: 88, contentWidths: [250] },
  { usernameWidth: 108, contentWidths: [140, 200, 310] },
  { usernameWidth: 100, contentWidths: [290, 160], attachment: { width: 240, height: 280 } },
];

/** Enough to fill a tall window. */
export const PLACEHOLDER_GROUPS = [...GROUPS, ...GROUPS];
