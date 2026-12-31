import { Anchor, Heading, Text } from 'discord-mana';
import styles from './NoEvents.module.css';

const ROLES_LINK = <strong>Server Settings &gt; Roles</strong>;

interface NoEventsProps {
  /** Opens the roles in the server settings. Leave it out when they can't manage roles. */
  onOpenRoles?: () => void;
}

export const NoEvents = ({ onOpenRoles }: NoEventsProps) => (
  <div className={styles.empty}>
    <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
      There are no upcoming events.
    </Heading>

    <Text variant="body-sm/normal">Schedule an event for any planned activity in your server.</Text>

    {onOpenRoles && (
      <Text className={styles.tip} variant="body-sm/normal">
        You can give other people permission to create events in <Anchor onClick={onOpenRoles}>{ROLES_LINK}</Anchor>.
      </Text>
    )}
  </div>
);
