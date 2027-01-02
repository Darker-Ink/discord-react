import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  ButtonColors,
  ButtonLooks,
  ButtonSizes,
  ChevronSmallDownIcon,
  CircleErrorIcon,
  LegacyButton,
  Popout,
  Tooltip,
  type LegacyButtonProps,
} from 'discord-mana';
import { useRef } from 'react';
import { ONBOARDING_PAGE } from '@/features/onboarding';
import { goBackToSettings, stopViewing } from '@/features/server-settings/lib/viewAsRole';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { ViewedRolesPicker } from './ViewedRolesPicker';
import styles from './ViewedRolesBar.module.css';

const BarButton = ({ className, ...props }: LegacyButtonProps) => (
  <LegacyButton
    {...props}
    look={ButtonLooks.OUTLINED}
    color={ButtonColors.WHITE}
    size={ButtonSizes.NONE}
    className={clsx(styles.button, className)}
    innerClassName={styles.buttonContent}
  />
);

const BackArrow = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" className={styles.arrow} aria-hidden>
    <path fill="currentColor" d="M20 13v-2H8l5.5-5.5-1.42-1.42L4.16 12l7.92 7.92 1.42-1.42L8 13z" />
  </svg>
);

interface ViewedRolesBarProps {
  guildId: string | null;

  /** In the settings of the server. */
  isOverLayer?: boolean;
}

/** Shows at the top while the user sees a server as someone with other roles does. */
export const ViewedRolesBar = ({ guildId, isOverLayer }: ViewedRolesBarProps) => {
  const roleIds = useClientStore('viewedRoles', (state) => state.roleIds[guildId ?? '']);
  const isNewMember = useClientStore('viewedRoles', (state) => state.newMembers[guildId ?? ''] ?? false);
  const { channelId } = useCurrentRoute();
  const selectRef = useRef<HTMLButtonElement>(null);

  if (!guildId || !roleIds) {
    return null;
  }

  // The questions decide which roles there are.
  const isAnswering = isNewMember && channelId === ONBOARDING_PAGE;

  const getText = () => {
    if (!isNewMember) {
      return intl.formatToPlainString(t.VIEWING_AS_ROLES, { numRoles: roleIds.length });
    }

    return isAnswering
      ? intl.string(t.VIEW_AS_MEMBER_DESCRIPTION)
      : intl.formatToPlainString(t.VIEW_AS_MEMBER_DESCRIPTION_WITH_ROLES, { numRoles: roleIds.length });
  };

  return (
    <div className={clsx(styles.bar, isOverLayer && styles.overLayer)}>
      <BarButton className={styles.side} onClick={() => goBackToSettings(guildId)}>
        <BackArrow />
        {intl.string(isNewMember ? t.VIEWING_AS_ONBOARDING_MEMBER_BACK : t.VIEWING_AS_ROLES_BACK)}
      </BarButton>

      <div className={styles.content}>
        <div className={styles.text}>{getText()}</div>

        {!isAnswering && (
          <Popout
            targetElementRef={selectRef}
            position="bottom"
            renderPopout={() => <ViewedRolesPicker guildId={guildId} roleIds={roleIds} />}
          >
            {(props) => (
              <BarButton {...props} buttonRef={selectRef}>
                {intl.string(t.VIEWING_AS_ROLES_SELECT)}

                <ChevronSmallDownIcon
                  size="custom"
                  width={16}
                  height={16}
                  color="currentColor"
                  className={styles.caret}
                />
              </BarButton>
            )}
          </Popout>
        )}

        {isNewMember && !isAnswering && (
          <Tooltip asContainer text={intl.string(t.VIEW_AS_MEMBER_ROLES_WARNING)}>
            <CircleErrorIcon className={styles.warning} size="xs" color="var(--yellow-300)" />
          </Tooltip>
        )}
      </div>

      {!isNewMember && (
        <BarButton className={clsx(styles.side, styles.end)} onClick={() => stopViewing(guildId)}>
          {intl.string(t.DISABLE)}
        </BarButton>
      )}
    </div>
  );
};
