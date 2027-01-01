import type { User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import { openBadgeDirectory } from '@/features/badges';
import { openFullProfile } from '@/features/user-profile';
import { ProfileSection } from './ProfileSection';

/** Widgets are changed on the profile itself. */
export const WidgetsSection = ({ user }: { user: User }) => (
  <ProfileSection title={intl.string(t.USER_SETTINGS_PROFILE_WIDGETS)}>
    <Button
      size="sm"
      text={intl.string(t.USER_SETTINGS_ADD_PROFILE_WIDGETS)}
      onClick={() => openFullProfile(user, null, { tab: 'WIDGETS' })}
    />
  </ProfileSection>
);

export const BadgesSection = () => (
  <ProfileSection title={intl.string(t.BADGES)} description={intl.string(t.USER_SETTINGS_BADGES_DESCRIPTION)}>
    <Button size="sm" text={intl.string(t.USER_SETTINGS_VIEW_BADGES)} onClick={() => openBadgeDirectory()} />
  </ProfileSection>
);
