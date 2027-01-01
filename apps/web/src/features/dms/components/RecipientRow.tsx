import clsx from 'clsx';
import { Avatar, Checkbox, Clickable, Text, getDefaultAvatarURL } from 'discord-mana';
import type { Recipient } from '@/features/dms/lib/recipients';
import { getDisplayName, getUserTag } from '@/shared/lib/names';
import { MutualServers } from './MutualServers';
import styles from './RecipientRow.module.css';

interface RecipientRowProps {
  id: string;
  person: Recipient;

  /** The arrow keys or the mouse are on it. */
  isActive: boolean;

  isChecked: boolean;
  isDisabled: boolean;
  onToggle: () => void;
  onHover: () => void;
}

/** Someone to add, with a checkbox. */
export const RecipientRow = ({ id, person, isActive, isChecked, isDisabled, onToggle, onHover }: RecipientRowProps) => (
  <div role="row">
    <div id={id} role="gridcell" aria-selected={isChecked}>
      <Clickable
        className={clsx(styles.target, isDisabled && styles.disabled)}
        role="checkbox"
        // The arrow keys of the search field go through the rows.
        tabIndex={-1}
        aria-checked={isChecked}
        aria-disabled={isDisabled}
        onClick={onToggle}
        onMouseEnter={onHover}
      >
        <div className={clsx(styles.row, isActive && styles.active)}>
          <Avatar
            className={styles.avatar}
            src={getDefaultAvatarURL(person, 32)}
            size="SIZE_32"
            status={person.status ?? 'offline'}
            aria-label={person.username}
          />

          <div className={styles.names}>
            <Text tag="strong" className={styles.name} variant="body-md/medium" aria-hidden>
              {person.matchedName ?? getDisplayName(person)}
            </Text>

            <Text className={styles.subtext} variant="body-xs/normal" color="text-muted">
              <span>{getUserTag(person)}</span>
              {person.mutualGuilds && person.mutualGuilds.length > 0 && <MutualServers guilds={person.mutualGuilds} />}
            </Text>
          </div>

          <Checkbox checked={isChecked} disabled={isDisabled} displayOnly usageVariant="indicator" />
        </div>
      </Clickable>
    </div>
  </div>
);
