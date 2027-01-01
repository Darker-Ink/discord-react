import { NumberBadge, tokens, type NumberBadgeProps } from 'discord-mana';

interface MentionBadgeProps extends NumberBadgeProps {
  /** None of the counted messages mention the user. */
  isLowImportance?: boolean;
}

/** How many mentions something has. It's gray when they aren't really for the user. */
export const MentionBadge = ({ isLowImportance = false, ...props }: MentionBadgeProps) => (
  <NumberBadge {...props} {...(isLowImportance && { color: tokens.colors.BACKGROUND_MOD_STRONG.css })} />
);
