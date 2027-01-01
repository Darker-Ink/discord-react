import { intl, t } from '@discord/i18n';
import { CircleInformationIcon, EyeSlashIcon, Text } from 'discord-mana';
import { WishlistMenuButton } from './WishlistMenuButton';
import styles from './WishlistHeader.module.css';

interface WishlistHeaderProps {
  count: number;
  isOwn: boolean;
  isPublic: boolean;

  /** The user isn't an adult, so only friends see it. */
  isForFriends: boolean;

  onError: () => void;
}

export const WishlistHeader = ({ count, isOwn, isPublic, isForFriends, onError }: WishlistHeaderProps) => {
  const Icon = isPublic ? CircleInformationIcon : EyeSlashIcon;

  return (
    <>
      {isOwn && (!isPublic || isForFriends) && (
        <div className={styles.notice}>
          <Icon size="xs" />

          <Text variant="body-xs/normal" color="text-subtle">
            {intl.string(isPublic ? t.WISHLIST_UK_TEEN_DISCLAIMER : t.WISHLIST_PRIVATE_WISHLIST)}
          </Text>
        </div>
      )}

      <div className={styles.header}>
        <Text variant="body-xs/semibold" color="text-subtle">
          {intl.format(t.WISHLIST_ITEM_LABEL, { count })}
        </Text>

        {isOwn && <WishlistMenuButton isPublic={isPublic} onError={onError} />}
      </div>
    </>
  );
};
