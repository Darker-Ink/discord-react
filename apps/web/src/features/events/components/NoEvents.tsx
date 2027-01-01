import { intl, t } from '@discord-react/intl';
import { Heading, Text } from 'discord-mana';
import styles from './NoEvents.module.css';

interface NoEventsProps {
  /** Opens the roles in the server settings. Leave it out when they can't manage roles. */
  onOpenRoles?: () => void;
}

export const NoEvents = ({ onOpenRoles }: NoEventsProps) => (
  <div className={styles.empty}>
    <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
      {intl.string(t.GUILD_EVENT_MODAL_EMPTY_TITLE)}
    </Heading>

    <Text variant="body-sm/normal">{intl.string(t.GUILD_EVENT_MODAL_EMPTY_SUBTITLE)}</Text>

    {onOpenRoles && (
      <Text className={styles.tip} variant="body-sm/normal">
        {intl.format(t.GUILD_EVENT_ROLE_TIP, { onClick: onOpenRoles })}
      </Text>
    )}
  </div>
);
