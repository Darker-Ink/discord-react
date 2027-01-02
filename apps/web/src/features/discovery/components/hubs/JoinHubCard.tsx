import { intl, t } from '@discord/i18n';
import { Button, HubIcon, Text, tokens } from 'discord-mana';
import { discoveryModals } from '@/features/discovery/modals';
import styles from './JoinHubCard.module.css';

export const JoinHubCard = ({ hasHub }: { hasHub: boolean }) => (
  <div className={styles.card}>
    <div className={styles.icon}>
      <HubIcon size="md" color={tokens.colors.WHITE} />
    </div>

    <Text color="text-strong" variant="body-lg/semibold" className={styles.title}>
      {intl.string(hasHub ? t.HUB_EMAIL_CONNECTION_ADD_HEADER : t.HUB_EMAIL_CONNECTION_JOIN_HEADER)}
    </Text>

    <Text color="text-default" variant="body-sm/normal" className={styles.description}>
      {intl.string(hasHub ? t.HUB_EMAIL_CONNECTION_ADD_DESCRIPTION : t.HUB_EMAIL_CONNECTION_JOIN_CARD_DESCRIPTION)}
    </Text>

    <Button
      fullWidth
      variant={hasHub ? 'secondary' : 'active'}
      text={intl.string(hasHub ? t.HUB_EMAIL_CONNECTION_JOIN_ANOTHER : t.HUB_EMAIL_CONNECTION_JOIN_MY_SCHOOOL)}
      onClick={() => void discoveryModals.joinHub.open()}
    />
  </div>
);
