import { intl, t } from '@discord/i18n';
import { Heading, HeadingLevel, HiddenVisually } from 'discord-mana';
import { use } from 'react';
import { useStreamerModeNotice } from '@/features/settings/hooks/useStreamerModeNotice';
import { useProfileState } from '@/features/settings/pages/profiles/hooks/useProfileState';
import { openProfileTab } from '@/features/settings/pages/profiles/lib/profileStore';
import { UnsavedChangesContext } from '@/shared/components/UnsavedChanges';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { MainProfile } from './MainProfile';
import { ProfileTabs } from './ProfileTabs';
import { ServerProfiles } from './ServerProfiles';

/** Everything on the page. A tab with unsaved changes can't be left. */
export const Profiles = () => {
  const user = useCurrentUser();
  const tab = useProfileState((state) => state.tab);
  const streamerModeNotice = useStreamerModeNotice();
  const { tryToLeave } = use(UnsavedChangesContext);

  if (!user) {
    return null;
  }

  return (
    <div>
      <HiddenVisually>
        <Heading variant="heading-xl/medium">{intl.string(t.USER_SETTINGS_PROFILES)}</Heading>
      </HiddenVisually>

      <HeadingLevel>
        <ProfileTabs selected={tab} onSelect={(next) => next !== tab && tryToLeave(() => openProfileTab(next))} />
        {streamerModeNotice ?? (tab === 'servers' ? <ServerProfiles user={user} /> : <MainProfile user={user} />)}
      </HeadingLevel>
    </div>
  );
};
