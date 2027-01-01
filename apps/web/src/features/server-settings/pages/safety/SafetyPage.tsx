import { intl, t } from '@discord/i18n';
import { Heading } from 'discord-mana';
import type { ComponentType } from 'react';
import { streamerMode } from '@discord/settings';
import { StreamerModeNotice } from '@/features/settings';
import { BackButton } from '@/features/server-settings/components/BackButton';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { AutoModPage } from '@/features/server-settings/pages/automod/AutoModPage';
import { isCommunity } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { PermissionsSection } from './components/PermissionsSection';
import { RaidsSection } from './components/RaidsSection';
import { SafetyOverview } from './components/SafetyOverview';
import { SpamSection } from './components/SpamSection';
import { openSafetySection, useSafetySection } from './lib/safetyView';
import { SimpleSafety } from './SimpleSafety';
import styles from './SafetyPage.module.css';

const SECTIONS = {
  raids: { title: t.GUILD_SETTINGS_SAFETY_CAPTCHA_RAID_PROTECTION, Content: RaidsSection },
  spam: { title: t.GUILD_SETTINGS_SAFETY_DM_SPAM_PROTECTION, Content: SpamSection },
  permissions: { title: t.PERMISSIONS, Content: PermissionsSection },
};

const Section = ({ title, Content }: { title: string; Content: ComponentType }) => (
  <div>
    <Heading variant="heading-lg/semibold" color="text-strong" className={styles.title}>
      {title}
    </Heading>

    <Content />
  </div>
);

/** For communities: an overview that leads to its parts. */
const CommunitySafety = () => {
  const section = useSafetySection();

  if (section === 'overview') {
    return <SafetyOverview />;
  }

  return (
    <>
      <BackButton onClick={() => openSafetySection('overview')} />

      {section === 'automod' ? (
        <AutoModPage />
      ) : (
        <Section title={intl.string(SECTIONS[section].title)} Content={SECTIONS[section].Content} />
      )}
    </>
  );
};

export const SafetyPage = () => {
  const guild = useOpenGuild();
  const isStreaming = streamerMode.use('isOn');

  if (isCommunity(guild)) {
    return <CommunitySafety />;
  }

  return isStreaming ? <StreamerModeNotice /> : <SimpleSafety />;
};
