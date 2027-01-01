import { Button, IconButton, Tooltip } from '@discord-mana/components';
import { ChatIcon, MoreHorizontalIcon, UserPlusIcon } from '@discord-mana/icons';
import { isInstallable, UserProfileAddAppButton } from './AddAppButton';
import { EditProfileButton } from './EditProfileButton';
import {
  FRIEND_ICONS,
  FriendMenu,
  isFriendRelationship,
  ProfileOverflowMenu,
  useFriendLabel,
  type FriendRelationshipType,
  type UserProfileOtherProfile,
} from './ProfileMenus';
import { RelationshipTypes, type APIProfileUser } from './types';
import { useUserProfileActions } from './UserProfileActions';
import type { UserProfileData } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './UserProfileModal.module.css';

const FriendButton = ({
  user,
  relationshipType,
}: {
  user: APIProfileUser;
  relationshipType: FriendRelationshipType;
}) => {
  const label = useFriendLabel(relationshipType);

  return (
    <FriendMenu user={user} relationshipType={relationshipType}>
      {(menuProps) => (
        <Tooltip asContainer ariaHidden text={label}>
          <IconButton
            variant="secondary"
            size="sm"
            icon={FRIEND_ICONS[relationshipType]}
            aria-label={label}
            disabled={!menuProps}
            {...menuProps}
          />
        </Tooltip>
      )}
    </FriendMenu>
  );
};

FriendButton.displayName = 'ProfileFriendButton';

interface ProfileButtonsProps {
  data: UserProfileData;
  isCurrentUser: boolean;
  guildId: string | null;
  onClose: () => void;
  onSendMessage?: () => void;
  otherProfile?: UserProfileOtherProfile | null;
}

/** What to do about someone, under their name in the full profile. */
export const ProfileButtons = ({
  data,
  isCurrentUser,
  guildId,
  onSendMessage,
  onClose,
  otherProfile,
}: ProfileButtonsProps) => {
  const i18n = useUserProfileI18n();
  const { onAddFriend, onAddApp, onEditProfile } = useUserProfileActions();
  const { user, relationshipType } = data;

  if (relationshipType === RelationshipTypes.BLOCKED) {
    return null;
  }

  const isKnown = isFriendRelationship(relationshipType);
  const { application } = data.displayProfile ?? {};
  const canAddApp = application != null && onAddApp != null && isInstallable(application);
  const canAddFriend = !isKnown && !isCurrentUser && user.bot !== true && onAddFriend != null;

  // Requests are answered with the buttons above these.
  const hasFriendButton = isKnown && relationshipType !== RelationshipTypes.PENDING_INCOMING;

  const canEdit = isCurrentUser && onEditProfile != null;

  return (
    <div className={styles.profileButtons}>
      {canEdit && <EditProfileButton isCompact guildId={guildId ?? null} onClose={onClose} />}

      {canAddFriend && (
        <Button
          autoFocus
          variant="primary"
          size="sm"
          icon={UserPlusIcon}
          text={i18n.ADD_FRIEND}
          onClick={() => void onAddFriend(user)}
        />
      )}

      {canAddApp && <UserProfileAddAppButton isMain user={user} data={data} />}

      {(canAddFriend || canAddApp) && onSendMessage && (
        <Tooltip asContainer ariaHidden text={i18n.MESSAGE}>
          <IconButton variant="secondary" size="sm" icon={ChatIcon} aria-label={i18n.MESSAGE} onClick={onSendMessage} />
        </Tooltip>
      )}

      {!canAddFriend && !canAddApp && !canEdit && (isCurrentUser || onSendMessage) && (
        <Button
          autoFocus={!isCurrentUser}
          variant="primary"
          size="sm"
          icon={ChatIcon}
          text={i18n.MESSAGE}
          disabled={isCurrentUser}
          onClick={onSendMessage}
        />
      )}

      {hasFriendButton && <FriendButton user={user} relationshipType={relationshipType} />}

      <ProfileOverflowMenu
        user={user}
        guildId={guildId}
        isCurrentUser={isCurrentUser}
        relationshipType={relationshipType}
        isIgnored={data.isIgnored}
        displayProfile={data.displayProfile}
        otherProfile={relationshipType !== RelationshipTypes.PENDING_INCOMING ? otherProfile : null}
      >
        {(menuProps) => (
          <Tooltip asContainer ariaHidden text={i18n.MORE}>
            <IconButton variant="secondary" size="sm" icon={MoreHorizontalIcon} aria-label={i18n.MORE} {...menuProps} />
          </Tooltip>
        )}
      </ProfileOverflowMenu>
    </div>
  );
};

ProfileButtons.displayName = 'ProfileButtons';
