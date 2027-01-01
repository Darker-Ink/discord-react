import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  ButtonColors,
  ButtonLooks,
  ButtonSizes,
  ChevronSmallDownIcon,
  LegacyButton,
  Popout,
  type LegacyButtonProps,
} from 'discord-mana';
import { useRef } from 'react';
import { goBackToRoles, stopViewing } from '@/features/server-settings/lib/viewAsRole';
import { useClientStore } from '@/shared/hooks/useClientStore';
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
  const selectRef = useRef<HTMLButtonElement>(null);

  if (!guildId || !roleIds) {
    return null;
  }

  return (
    <div className={clsx(styles.bar, isOverLayer && styles.overLayer)}>
      <BarButton className={styles.side} onClick={() => goBackToRoles(guildId)}>
        <BackArrow />
        {intl.string(t.VIEWING_AS_ROLES_BACK)}
      </BarButton>

      <div className={styles.content}>
        <div className={styles.text}>{intl.formatToPlainString(t.VIEWING_AS_ROLES, { numRoles: roleIds.length })}</div>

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
      </div>

      <BarButton className={clsx(styles.side, styles.end)} onClick={() => stopViewing(guildId)}>
        {intl.string(t.DISABLE)}
      </BarButton>
    </div>
  );
};
