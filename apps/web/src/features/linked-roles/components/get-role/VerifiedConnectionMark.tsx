import { intl, t } from '@discord/i18n';
import { CheckmarkSmallIcon, FlowerStarContainer, tokens, Tooltip } from 'discord-mana';

interface VerifiedConnectionMarkProps {
  /** X verified the account itself too. */
  isByTwitter: boolean;
}

/** Discord knows that the account is the user's. */
export const VerifiedConnectionMark = ({ isByTwitter }: VerifiedConnectionMarkProps) => (
  <Tooltip text={intl.string(isByTwitter ? t.CONNECTION_VERIFIED_ON_TWITTER : t.CONNECTION_VERIFIED)}>
    <FlowerStarContainer color={isByTwitter ? tokens.unsafe_rawColors.PLATFORM_TWITTER.css : 'var(--icon-muted)'}>
      <CheckmarkSmallIcon size="xs" color="var(--interactive-text-active)" />
    </FlowerStarContainer>
  </Tooltip>
);
