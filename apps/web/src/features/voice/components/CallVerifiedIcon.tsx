import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ShieldLockIcon, tokens, Tooltip } from 'discord-mana';
import { useIsCallVerified } from '@/features/voice/hooks/useVerifiedMembers';
import styles from './CallVerifiedIcon.module.css';

/** After a call's name, once the user compared codes with everyone in it. */
export const CallVerifiedIcon = ({ channel }: { channel: Channel }) =>
  useIsCallVerified(channel) && (
    <Tooltip text={intl.string(t.E2EE_CALL_VERIFIED_TOOLTIP)}>
      <ShieldLockIcon
        className={styles.icon}
        size="xs"
        color={tokens.colors.INTERACTIVE_TEXT_DEFAULT}
        aria-label={intl.string(t.E2EE_CALL_VERIFIED_A11Y)}
      />
    </Tooltip>
  );
