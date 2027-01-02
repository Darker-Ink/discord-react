import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ActivityStatus,
  Clickable,
  DisplayNameEffectDisplayTypes,
  getNameplate,
  useJumpSectionProps,
  useStatusName,
  Nameplate,
  NameplatePlacements,
  Popout,
  Text,
  UserPopoutContainer,
  UserNameWithEffects,
  type APIResolvedChannel,
} from 'discord-mana';
import { useRef, useState } from 'react';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { useVoicePresence } from '@/shared/hooks/useVoicePresence';
import { getDisplayName } from '@/shared/lib/names';
import { preloadProfile } from '@/features/user-profile';
import { useOwnPresence } from '@/features/account-panel/hooks/useOwnPresence';
import styles from './AccountPanel.module.css';
import { AccountPopout } from './AccountPopout';
import { PanelButtons } from './PanelButtons';

const Account = ({ user }: { user: User }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const jumpSectionProps = useJumpSectionProps();
  const [isHovered, setIsHovered] = useState(false);
  const visibleUser = useVisibleUser(user);
  const { status, activities } = useOwnPresence();
  const { voiceChannel, applicationStream } = useVoicePresence(user.id);
  const getStatusName = useStatusName();
  const name = getDisplayName(user);

  return (
    <section
      className={styles.panel}
      aria-label={intl.string(t.USER_ACCOUNT_REGION_A11Y_LABEL)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Nameplate
        nameplate={getNameplate(visibleUser)}
        hovered={isHovered}
        content={buttonRef}
        placement={NameplatePlacements.ACCOUNT}
      />

      <UserPopoutContainer
        user={user}
        preload={() => preloadProfile(user, null, 'account_popout')}
        targetElementRef={buttonRef}
        position="top"
        align="left"
        spacing={14}
        animation={Popout.Animation.FADE}
        fixed
        clickTrap
        renderPopout={({ closePopout }) => <AccountPopout user={visibleUser} onClose={closePopout} />}
      >
        {(popoutProps) => (
          <Clickable
            {...popoutProps}
            {...jumpSectionProps}
            innerRef={buttonRef}
            className={styles.account}
            aria-label={intl.string(t.USER_PROFILE_ACCOUNT_POPOUT_BUTTON_A11Y_LABEL)}
          >
            <UserAvatar user={visibleUser} status={status} isAnimated={isHovered} />

            <div className={styles.names}>
              <Text className={styles.name} variant="body-md/medium" color="text-strong">
                <UserNameWithEffects
                  userName={name}
                  displayNameStyles={user.display_name_styles}
                  effectDisplayType={
                    isHovered ? DisplayNameEffectDisplayTypes.ANIMATED : DisplayNameEffectDisplayTypes.STATIC
                  }
                  loop
                />
              </Text>

              <Text className={styles.details} variant="body-xs/medium" color="none">
                <div className={styles.status}>
                  {activities.length > 0 || voiceChannel ? (
                    <ActivityStatus
                      activities={activities}
                      applicationStream={applicationStream}
                      voiceChannel={voiceChannel as APIResolvedChannel | undefined}
                      animateEmoji={isHovered}
                      hideTooltip
                    />
                  ) : (
                    getStatusName(status)
                  )}
                </div>

                <div className={styles.username}>{user.username}</div>
              </Text>
            </div>
          </Clickable>
        )}
      </UserPopoutContainer>

      <PanelButtons />
    </section>
  );
};

/** Who's logged in, over the bottom of both lists. */
export const AccountPanel = () => {
  const user = useCurrentUser();

  return user && <Account user={user} />;
};
