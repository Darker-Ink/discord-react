import type { User } from '@discord-react/core';
import {
  ActivityStatus,
  Clickable,
  DisplayNameEffectDisplayTypes,
  getNameplate,
  humanizeStatus,
  IconButton,
  Nameplate,
  NameplatePlacements,
  Popout,
  SettingsIcon,
  Text,
  UserNameWithEffects,
} from 'discord-mana';
import { useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import { getDisplayName } from '@/shared/lib/names';
import { SETTINGS_PATH } from '@/shared/lib/routes';
import { useOwnPresence } from '@/features/account-panel/hooks/useOwnPresence';
import { AccountMenu } from './AccountMenu';
import styles from './AccountPanel.module.css';

const Account = ({ user }: { user: User }) => {
  const buttonRef = useRef<HTMLElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [, navigate] = useLocation();
  const visibleUser = useVisibleUser(user);
  const { status, activities } = useOwnPresence();
  const name = getDisplayName(user);

  return (
    <section
      className={styles.panel}
      aria-label="Your account"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Nameplate
        nameplate={getNameplate(visibleUser)}
        hovered={isHovered}
        content={buttonRef}
        placement={NameplatePlacements.ACCOUNT}
      />

      <Popout
        targetElementRef={buttonRef}
        position="top"
        align="left"
        spacing={16}
        animation={Popout.Animation.FADE}
        renderPopout={({ closePopout }) => <AccountMenu userId={user.id} status={status} onClose={closePopout} />}
      >
        {(popoutProps) => (
          <Clickable
            {...popoutProps}
            innerRef={buttonRef}
            className={styles.account}
            aria-label={`${name}, ${humanizeStatus(status)}, set your status`}
          >
            <UserAvatar user={visibleUser} status={status} isAnimated={isHovered} />

            <div className={styles.names}>
              <Text className={styles.name} variant="body-sm/medium" color="text-strong">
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
                  {activities.length > 0 ? (
                    <ActivityStatus activities={activities} animateEmoji={isHovered} hideTooltip />
                  ) : (
                    humanizeStatus(status)
                  )}
                </div>

                <div className={styles.username}>{user.username}</div>
              </Text>
            </div>
          </Clickable>
        )}
      </Popout>

      <div className={styles.settings}>
        <IconButton
          icon={SettingsIcon}
          variant="icon-only"
          size="sm"
          aria-label="Settings"
          onClick={() => navigate(SETTINGS_PATH)}
        />
      </div>
    </section>
  );
};

/** Who's logged in, over the bottom of both lists. */
export const AccountPanel = () => {
  const user = useCurrentUser();

  return user && <Account user={user} />;
};
