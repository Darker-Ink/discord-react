import clsx from 'clsx';
import { Anchor, Button, Text } from '@discord-mana/components';
import { RelationshipTypes } from './types';
import { useUserProfileActions } from './UserProfileActions';
import type { UserProfileData } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './ProfileOverlays.module.css';
import themeStyles from './UserProfileThemeContainer.module.css';

interface ProfileOverlayProps {
  data: UserProfileData;

  /** Popouts have a little less room, and nothing above it that's more important than the answer. */
  isPopout?: boolean;
}

const FriendRequest = ({ data: { user, displayName }, isPopout = false }: ProfileOverlayProps) => {
  const i18n = useUserProfileI18n();
  const { onAcceptRequest, onIgnoreRequest } = useUserProfileActions();

  return (
    <div className={clsx(themeStyles.overlay, styles.request, isPopout && styles.smallRequest)}>
      <Text variant="body-sm/normal">{i18n.SENT_FRIEND_REQUEST(displayName)}</Text>

      <div className={styles.buttons}>
        <Button
          variant={isPopout ? 'primary' : 'secondary'}
          size="sm"
          text={i18n.ACCEPT}
          onClick={() => void onAcceptRequest?.(user)}
        />

        <Button variant="secondary" size="sm" text={i18n.IGNORE} onClick={() => onIgnoreRequest?.(user)} />
      </div>
    </div>
  );
};

FriendRequest.displayName = 'ProfileFriendRequest';

/** That they were blocked or ignored. */
const Restriction = ({ data: { user, relationshipType, isIgnored }, isPopout = false }: ProfileOverlayProps) => {
  const i18n = useUserProfileI18n();
  const { onUnignore } = useUserProfileActions();

  return (
    <div className={clsx(themeStyles.overlay, styles.restriction, isPopout && styles.popoutRestriction)}>
      {relationshipType === RelationshipTypes.BLOCKED && (
        <Text variant="body-sm/semibold" color="text-default">
          {i18n.BLOCKED}
        </Text>
      )}

      {isIgnored && (
        <>
          <Text variant="body-sm/semibold" color="text-default">
            {i18n.IGNORED}
          </Text>

          <Text variant="body-sm/semibold" color="text-default">
            •
          </Text>

          <Text variant="body-sm/semibold" color="text-default">
            <Anchor onClick={() => onUnignore?.(user)}>{i18n.UNIGNORE}</Anchor>
          </Text>
        </>
      )}
    </div>
  );
};

Restriction.displayName = 'ProfileRestriction';

/** What to know about someone before the rest of their profile. */
export const ProfileOverlays = ({ data, isPopout }: ProfileOverlayProps) => {
  if (data.relationshipType === RelationshipTypes.PENDING_INCOMING) {
    return <FriendRequest data={data} isPopout={isPopout} />;
  }

  return data.relationshipType === RelationshipTypes.BLOCKED || data.isIgnored ? (
    <Restriction data={data} isPopout={isPopout} />
  ) : null;
};

ProfileOverlays.displayName = 'ProfileOverlays';
