import clsx from 'clsx';
import { Heading, IconButton, ModalRoot, Text, type ModalTransitionStateValue } from '@discord-mana/components';
import { CircleCheckIcon, XSmallIcon } from '@discord-mana/icons';
import { useProfileAssets } from './resolvers';
import { RestrictedAvatar, RestrictedButtons } from './RestrictionParts';
import { UserProfileThemeTypes } from './theme';
import { RelationshipTypes } from './types';
import type { UserProfileData } from './useUserProfileData';
import { UserProfileThemeContainer } from './UserProfileThemeContainer';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './RestrictedProfile.module.css';
import rootStyles from './UserProfileModalRoot.module.css';

const AVATAR_SIZE = 64;

interface RestrictedProfileProps {
  data: UserProfileData;
  transitionState: ModalTransitionStateValue | null | undefined;
  onClose: () => void;
  onShow: () => void;
}

/** Asks whether to show the profile of someone who was blocked or ignored. */
export const RestrictedProfile = ({ data, transitionState, onClose, onShow }: RestrictedProfileProps) => {
  const i18n = useUserProfileI18n();
  const assets = useProfileAssets();
  const { user, displayProfile, displayName } = data;
  const isBlocked = data.relationshipType === RelationshipTypes.BLOCKED;
  const avatarSrc = assets.avatarURL(user, AVATAR_SIZE);

  return (
    <ModalRoot
      hideShadow
      transitionState={transitionState}
      className={rootStyles.root}
      aria-label={i18n.PROFILE_LABEL(displayName)}
    >
      <UserProfileThemeContainer
        userId={user.id}
        displayProfile={displayProfile}
        avatarSrc={avatarSrc}
        themeType={UserProfileThemeTypes.MODAL_V2}
        className={clsx(rootStyles.outer, styles.container)}
      >
        <div className={rootStyles.modalHeaderButtons}>
          <IconButton variant="secondary" size="sm" icon={XSmallIcon} aria-label={i18n.CLOSE} onClick={onClose} />
        </div>

        <div className={styles.background} />

        <div className={styles.content}>
          <RestrictedAvatar data={data} />

          <div className={styles.question}>
            <Heading variant="heading-xl/semibold" color="text-default">
              {i18n.SHOW_RESTRICTED_PROFILE}
            </Heading>

            <Text variant="body-md/medium" color="text-default">
              {isBlocked ? i18n.YOU_BLOCKED(displayName) : i18n.YOU_IGNORED(displayName)}
            </Text>
          </div>

          <div className={styles.facts}>
            {[i18n.NOT_NOTIFIED, isBlocked ? i18n.STAYS_BLOCKED : i18n.STAYS_IGNORED].map((fact) => (
              <div key={fact} className={styles.fact}>
                <CircleCheckIcon color="var(--text-default)" />

                <Text variant="body-md/normal" color="text-strong">
                  {fact}
                </Text>
              </div>
            ))}
          </div>

          <RestrictedButtons data={data} size="md" onShow={onShow} />
        </div>
      </UserProfileThemeContainer>
    </ModalRoot>
  );
};

RestrictedProfile.displayName = 'RestrictedProfile';
