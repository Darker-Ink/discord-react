import { intl, t } from '@discord/i18n';
import { MenuItem, UserCheckIcon } from 'discord-mana';
import type { Person } from '@/shared/lib/names';
import { openMemberVerification } from './openMemberVerification';

/** Shows the code of someone in an encrypted call. Menus read their children, so this can't be a component. */
export const renderVerificationItem = (user: Person, { hasIcon = false }: { hasIcon?: boolean } = {}) => (
  <MenuItem
    key="verification-code"
    id="verification-code"
    label={intl.string(t.E2EE_VIEW_VERIFICATION_CODE)}
    icon={hasIcon ? UserCheckIcon : undefined}
    action={() => openMemberVerification(user)}
  />
);
