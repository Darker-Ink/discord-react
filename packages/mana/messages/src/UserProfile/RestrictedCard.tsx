import clsx from 'clsx';
import { Heading, Text } from '@discord-mana/components';
import { RestrictedAvatar, RestrictedButtons } from './RestrictionParts';
import { RelationshipTypes } from './types';
import type { UserProfileData } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './RestrictedCard.module.css';

const PICTURES = {
  popout: new URL('./assets/restricted-popout.svg', import.meta.url).href,
  panel: new URL('./assets/restricted-panel.svg', import.meta.url).href,
};

interface RestrictedCardProps {
  data: UserProfileData;
  layout: keyof typeof PICTURES;
  onShow: () => void;
}

/** Asks whether to show someone who was blocked or ignored, in place of what's in their popout or panel. */
export const RestrictedCard = ({ data, layout, onShow }: RestrictedCardProps) => {
  const i18n = useUserProfileI18n();
  const { displayName, relationshipType } = data;

  return (
    <div className={clsx(styles.card, styles[layout])}>
      <img alt="" src={PICTURES[layout]} className={styles.picture} aria-hidden />

      <div className={styles.content}>
        <div className={styles.question}>
          <RestrictedAvatar data={data} />

          <Heading variant="heading-lg/semibold">{i18n.SHOW_RESTRICTED_PROFILE}</Heading>

          <Text variant="body-sm/medium">
            {relationshipType === RelationshipTypes.BLOCKED
              ? i18n.YOU_BLOCKED_SUMMARY(displayName)
              : i18n.YOU_IGNORED_SUMMARY(displayName)}
          </Text>
        </div>

        <RestrictedButtons data={data} size="sm" onShow={onShow} />
      </div>
    </div>
  );
};

RestrictedCard.displayName = 'RestrictedCard';
