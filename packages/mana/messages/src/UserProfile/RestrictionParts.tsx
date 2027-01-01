import { Avatar, Button, Stack, TextButton } from '@discord-mana/components';
import { DenyIcon, EyeSlashIcon } from '@discord-mana/icons';
import { useProfileAssets } from './resolvers';
import { RelationshipTypes } from './types';
import { useUserProfileActions } from './UserProfileActions';
import type { UserProfileData } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './RestrictionParts.module.css';

const AVATAR_SIZE = 64;

/** Whether the profile of someone who was blocked or ignored is only shown after a question. */
export const useIsRestricted = ({ relationshipType, isIgnored }: UserProfileData) => {
  const { alwaysShowsIgnored } = useUserProfileActions();

  return relationshipType === RelationshipTypes.BLOCKED || (isIgnored && !alwaysShowsIgnored);
};

/** With why they're restricted in the corner. */
export const RestrictedAvatar = ({ data: { user, relationshipType } }: { data: UserProfileData }) => {
  const assets = useProfileAssets();
  const RestrictionIcon = relationshipType === RelationshipTypes.BLOCKED ? DenyIcon : EyeSlashIcon;

  return (
    <div className={styles.avatar}>
      <Avatar size="SIZE_56" src={assets.avatarURL(user, AVATAR_SIZE)} aria-label={user.username} />

      <div className={styles.icon}>
        <RestrictionIcon />
      </div>
    </div>
  );
};

RestrictedAvatar.displayName = 'RestrictedAvatar';

interface RestrictedButtonsProps {
  data: UserProfileData;
  size: 'sm' | 'md';
  onShow: () => void;
}

export const RestrictedButtons = ({ data, size, onShow }: RestrictedButtonsProps) => {
  const i18n = useUserProfileI18n();
  const { onAlwaysShowIgnored } = useUserProfileActions();

  const showAlways = () => {
    onAlwaysShowIgnored?.();
    onShow();
  };

  return (
    <Stack align="center">
      <Button size={size} variant="primary" text={i18n.SHOW_PROFILE_ANYWAY} onClick={onShow} />

      {data.isIgnored && (
        <TextButton variant="primary" textVariant="body-sm/medium" text={i18n.DONT_SHOW_AGAIN} onClick={showAlways} />
      )}
    </Stack>
  );
};

RestrictedButtons.displayName = 'RestrictedButtons';
