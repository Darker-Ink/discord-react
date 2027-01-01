import { intl, t } from '@discord/i18n';
import type { APIApplication } from 'discord-api-types/v10';
import { Text, UnknownGameIcon } from 'discord-mana';
import { isIncoming, type Person } from '@/features/friends/lib/people';
import { useHidesRequestNotes } from '@/shared/hooks/useHidesRequestNotes';
import { getImageURL } from '@/shared/lib/cdn';
import { getUserTag, isProvisional } from '@/shared/lib/names';
import styles from './RequestDetails.module.css';
import { RequestNote } from './RequestNote';

const ICON_SIZE = 16;

const Game = ({ id, icon, name }: APIApplication) => (
  <>
    {icon ? (
      <img className={styles.icon} src={getImageURL(`app-icons/${id}`, icon, { size: ICON_SIZE * 2 })} alt="" />
    ) : (
      <UnknownGameIcon className={styles.icon} color="currentColor" />
    )}

    <Text variant="body-sm/medium" color="text-subtle">
      {name}
    </Text>
  </>
);

interface RequestDetailsProps {
  person: Person;

  /** What it was sent from. */
  application?: APIApplication;
}

/** Who a request is from, what they wrote with it and the game it was sent from. */
export const RequestDetails = ({ person, application }: RequestDetailsProps) => {
  const { user, relationship, game } = person;
  const note = useHidesRequestNotes() ? undefined : relationship?.note;

  // All that's known of them is the game.
  const isOnlyGame = isProvisional(user);

  return (
    <div className={styles.details}>
      {!isOnlyGame &&
        (note ? (
          <RequestNote note={note} isHidden={isIncoming(person)} />
        ) : (
          <Text variant="body-sm/medium" color="text-subtle">
            {game ? intl.string(t.GAME_FRIEND) : getUserTag(user)}
          </Text>
        ))}

      {application && (
        <>
          {!isOnlyGame && <span className={styles.dot} />}
          <Game {...application} />
        </>
      )}
    </div>
  );
};
