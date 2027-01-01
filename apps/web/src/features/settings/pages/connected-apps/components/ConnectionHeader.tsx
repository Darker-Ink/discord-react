import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Text, XSmallIcon, type TextColor } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './ConnectionHeader.module.css';

interface ConnectionHeaderProps {
  name: string;
  icon?: string;
  hasRoundIcon?: boolean;

  /** Next to the name. */
  badge?: ReactNode;

  service: string;
  serviceColor?: TextColor;
  onDisconnect: () => void;
}

export const ConnectionHeader = ({
  name,
  icon,
  hasRoundIcon = false,
  badge,
  service,
  serviceColor = 'text-default',
  onDisconnect,
}: ConnectionHeaderProps) => (
  <div className={styles.header}>
    <img className={clsx(styles.icon, hasRoundIcon && styles.round)} src={icon} alt={service} draggable={false} />

    <div>
      <div className={styles.name}>
        <Text variant="body-md/semibold" color="text-strong" className={styles.text}>
          {name}
        </Text>

        {badge && <div className={styles.badge}>{badge}</div>}
      </div>

      <Text variant="body-xs/normal" color={serviceColor} className={styles.text}>
        {service}
      </Text>
    </div>

    <Clickable
      className={styles.disconnect}
      aria-label={intl.string(t.SERVICE_CONNECTIONS_DISCONNECT)}
      focusProps={{ offset: { top: -4, left: -4, right: -4 } }}
      onClick={onDisconnect}
    >
      <XSmallIcon size="xs" color="currentColor" />
    </Clickable>
  </div>
);
