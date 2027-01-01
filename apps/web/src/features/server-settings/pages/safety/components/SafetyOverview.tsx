import { intl, t } from '@discord/i18n';
import { Avatar, Button, Heading, Text } from 'discord-mana';
import { useId } from 'react';
import automodPicture from '@/features/server-settings/pages/safety/assets/safety-automod.svg';
import permissionsPicture from '@/features/server-settings/pages/safety/assets/safety-permissions.svg';
import raidsPicture from '@/features/server-settings/pages/safety/assets/safety-raids.svg';
import spamPicture from '@/features/server-settings/pages/safety/assets/safety-spam.svg';
import { useSectionCounts } from '@/features/server-settings/pages/safety/hooks/useSectionCounts';
import { openSafetySection, type SafetySection } from '@/features/server-settings/pages/safety/lib/safetyView';
import styles from './SafetyOverview.module.css';

interface SectionRowProps {
  section: SafetySection;
  title: string;
  picture: string;
  note: string;
}

const SectionRow = ({ section, title, picture, note }: SectionRowProps) => {
  const titleId = useId();

  return (
    <div className={styles.section} role="group" aria-labelledby={titleId}>
      <div className={styles.about}>
        <Avatar src={picture} size="SIZE_40" aria-hidden />

        <div>
          <Heading variant="heading-sm/semibold" color="text-strong" id={titleId}>
            {title}
          </Heading>

          <Text variant="body-xs/medium" color="text-default">
            {note}
          </Text>
        </div>
      </div>

      <Button
        size="sm"
        variant="secondary"
        aria-describedby={titleId}
        text={intl.string(t.EDIT)}
        onClick={() => openSafetySection(section)}
      />
    </div>
  );
};

/** The parts of the page, with how much of each is on. */
export const SafetyOverview = () => {
  const counts = useSectionCounts();

  return (
    <div>
      <Heading variant="heading-lg/semibold" color="text-strong" className={styles.title}>
        {intl.string(t.GUILD_SETTINGS_SAFETY_SETUP_HEADER)}
      </Heading>

      <div className={styles.sections}>
        <SectionRow
          section="raids"
          title={intl.string(t.GUILD_SETTINGS_SAFETY_CAPTCHA_RAID_PROTECTION)}
          picture={raidsPicture}
          note={counts.raids}
        />

        <SectionRow
          section="spam"
          title={intl.string(t.GUILD_SETTINGS_SAFETY_DM_SPAM_PROTECTION)}
          picture={spamPicture}
          note={counts.spam}
        />

        <SectionRow
          section="automod"
          title={intl.string(t.GUILD_SETTINGS_AUTOMOD_TITLE)}
          picture={automodPicture}
          note={counts.automod}
        />

        <SectionRow
          section="permissions"
          title={intl.string(t.PERMISSIONS)}
          picture={permissionsPicture}
          note={counts.permissions}
        />
      </div>
    </div>
  );
};
