import { clsx } from 'clsx';
import { CheckmarkLargeIcon, Heading, Text, XSmallIcon } from 'discord-mana';
import styles from './PermissionList.module.css';

interface PermissionGroupProps {
  title?: string;
  names: string[];
  isGranted: boolean;
}

const PermissionGroup = ({ title, names, isGranted }: PermissionGroupProps) => {
  const Icon = isGranted ? CheckmarkLargeIcon : XSmallIcon;

  return (
    names.length > 0 && (
      <>
        {title && (
          <Heading variant="heading-xs/semibold" color="text-strong">
            {title}
          </Heading>
        )}

        <div className={styles.permissions}>
          {names.map((name) => (
            <div key={name} className={styles.permission}>
              <Icon size="xs" color="currentColor" className={clsx(styles.icon, isGranted && styles.isGranted)} />
              <Text variant="body-sm/normal">{name}</Text>
            </div>
          ))}
        </div>
      </>
    )
  );
};

interface PermissionListProps {
  granted: string[];
  grantedTitle?: string;
  denied?: string[];
  deniedTitle?: string;
}

/** What someone can do with a tick, and what they can't with a cross. */
export const PermissionList = ({ granted, grantedTitle, denied = [], deniedTitle }: PermissionListProps) => (
  <div className={styles.list}>
    <PermissionGroup title={grantedTitle} names={granted} isGranted />
    <PermissionGroup title={deniedTitle} names={denied} isGranted={false} />
  </div>
);
