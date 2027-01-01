import { intl, t } from '@discord/i18n';
import { CheckmarkSmallIcon, FlowerStarContainer, Tooltip, tokens } from 'discord-mana';

/** Next to an account that X verified. */
export const VerifiedTick = () => (
  <Tooltip text={intl.string(t.CONNECTION_VERIFIED_ON_TWITTER)}>
    <FlowerStarContainer color={tokens.unsafe_rawColors.PLATFORM_TWITTER.css}>
      <CheckmarkSmallIcon size="xs" color={tokens.unsafe_rawColors.WHITE.css} />
    </FlowerStarContainer>
  </Tooltip>
);
