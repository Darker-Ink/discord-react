import {
  Avatar,
  CheckmarkLargeIcon,
  Clickable,
  Text,
  Tooltip,
  XSmallIcon,
  getAvatarSize,
  getDefaultAvatarURL,
} from 'discord-mana';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
import styles from './OtherRequestRow.module.css';

const AVATAR_SIZE = 'SIZE_32';

interface OtherRequestRowProps {
  user: Person;

  /** Why the request is in this list. */
  details: string;

  onAccept: () => void;
  onIgnore: () => void;
  onOpenProfile: () => void;
}

export const OtherRequestRow = ({ user, details, onAccept, onIgnore, onOpenProfile }: OtherRequestRowProps) => {
  const name = getDisplayName(user);

  return (
    <div className={styles.row}>
      <Clickable className={styles.user} onClick={onOpenProfile}>
        <Avatar
          src={getDefaultAvatarURL(user, getAvatarSize(AVATAR_SIZE))}
          size={AVATAR_SIZE}
          aria-label={name}
          aria-hidden
        />

        <div>
          <Text variant="body-md/semibold" color="text-strong" lineClamp={1}>
            {name}
          </Text>

          <Text variant="body-sm/medium" color="text-muted">
            {details}
          </Text>
        </div>
      </Clickable>

      <Tooltip text="Accept">
        <Clickable className={styles.accept} aria-label={`Accept ${name}`} onClick={onAccept}>
          <CheckmarkLargeIcon size="refresh_sm" color="currentColor" />
        </Clickable>
      </Tooltip>

      <Tooltip text="Ignore">
        <Clickable className={styles.ignore} aria-label={`Ignore ${name}`} onClick={onIgnore}>
          <XSmallIcon size="refresh_sm" color="currentColor" />
        </Clickable>
      </Tooltip>
    </div>
  );
};
