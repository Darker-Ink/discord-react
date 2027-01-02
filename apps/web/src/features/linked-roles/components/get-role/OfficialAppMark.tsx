import { intl, t } from '@discord/i18n';
import { CheckmarkSmallIcon, FlowerStarContainer, tokens, Tooltip } from 'discord-mana';
import styles from './RequirementCard.module.css';

export const OfficialAppMark = () => (
  <Tooltip text={intl.string(t.CONNECTIONS_ROLE_OFFICIAL_ICON_TOOLTIP)}>
    <FlowerStarContainer className={styles.tag} color="var(--green-360)" size={16}>
      <CheckmarkSmallIcon size="xs" color={tokens.unsafe_rawColors.WHITE.css} />
    </FlowerStarContainer>
  </Tooltip>
);
