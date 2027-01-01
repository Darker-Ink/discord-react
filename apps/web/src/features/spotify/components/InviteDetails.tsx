import { getPartyMembers, SECOND, type Activity } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { formatElapsed, MusicIcon, Text } from 'discord-mana';
import { AvatarPile } from '@/shared/components/AvatarPile';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useNow } from '@/shared/hooks/useNow';
import { client } from '@/shared/lib/client';
import styles from './InviteDetails.module.css';

const MAX_FACES = 8;
const FACE_SIZE = 16;

/** How long the song has been playing, and who listens. */
export const InviteDetails = ({ activity: { party, timestamps, created_at: createdAt } }: { activity: Activity }) => {
  const now = useNow();
  const start = Number(timestamps?.start ?? createdAt);
  const end = Number(timestamps?.end ?? Infinity);

  const listenerIds = useClientStore('presences', (presences) => {
    const { ownPresence, currentUser } = client.stores;

    return getPartyMembers(party?.id ?? '', currentUser.getState().user?.id ?? '', presences, ownPresence.getState());
  });

  return (
    <div className={styles.details}>
      {start > 0 && (
        <div className={styles.line}>
          <MusicIcon size="xxs" color="currentColor" />

          <Text variant="body-xs/normal" color="none">
            {formatElapsed(Math.max(0, Math.min(now, end) - start) / SECOND)}
          </Text>
        </div>
      )}

      {listenerIds.length > 0 && (
        <div className={styles.line}>
          <div className={styles.faces}>
            <AvatarPile userIds={listenerIds.slice(0, MAX_FACES)} size={FACE_SIZE} showsUnknown />
          </div>

          <Text variant="body-xs/medium" color="none">
            {intl.formatToPlainString(t.USER_ACTIVITY_LISTENING_PARTY_UNLIMITED, { partySize: listenerIds.length })}
          </Text>
        </div>
      )}
    </div>
  );
};
