import { intl, t } from '@discord/i18n';
import { AvatarSizes, getUserDisplayName, PencilIcon, Text } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import type { User } from '@discord/core';
import styles from './EditProfilesItem.module.css';

const Person = ({ user }: { user: User }) => (
  <div className={styles.item}>
    <UserAvatar user={useVisibleUser(user)} size={AvatarSizes.SIZE_48} isAnimated />

    <div className={styles.text}>
      <Text variant="body-md/medium" color="text-strong" lineClamp={1}>
        {getUserDisplayName(user)}
      </Text>

      <div className={styles.edit}>
        <Text variant="body-sm/normal" color="currentColor" lineClamp={1}>
          {intl.string(t.EDIT_PROFILES)}
        </Text>

        <PencilIcon size="xxs" color="currentColor" />
      </div>
    </div>
  </div>
);

/** Above the search in the sidebar: who the user is, in place of the name of the page. */
export const EditProfilesItem = () => {
  const user = useCurrentUser();

  return user && <Person user={user} />;
};
