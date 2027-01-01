import { intl, t } from '@discord/i18n';
import { Heading, isThemeLight, Text, useThemeContext } from 'discord-mana';
import { useEffect, useState } from 'react';
import joinerDark from '@/features/server-settings/pages/onboarding/assets/guide-joiner-dark.webp';
import joinerLight from '@/features/server-settings/pages/onboarding/assets/guide-joiner-light.webp';
import memberDark from '@/features/server-settings/pages/onboarding/assets/guide-member-dark.webp';
import memberLight from '@/features/server-settings/pages/onboarding/assets/guide-member-light.webp';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { useSaveOnLeave } from '@/features/server-settings/pages/onboarding/hooks/useSaveOnLeave';
import { saveGuide } from '@/features/server-settings/pages/onboarding/lib/guideDraft';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { client } from '@/shared/lib/client';
import { GuideBannerSection } from './GuideBannerSection';
import styles from './GuideStep.module.css';
import { ResourceEditor } from './ResourceEditor';
import { ResourceSuggestions } from './ResourceSuggestions';
import { TaskEditor } from './TaskEditor';
import { TaskExample } from './TaskExample';
import { WelcomeSign } from './WelcomeSign';

type Viewer = 'joiner' | 'member';

const PICTURES = {
  joiner: { dark: joinerDark, light: joinerLight },
  member: { dark: memberDark, light: memberLight },
};

const RESOURCE_PERKS = [
  t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_RESOURCE_BULLET_1,
  t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_RESOURCE_BULLET_2,
  t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_RESOURCE_BULLET_3,
];

/** How the guide looks to someone who just joined, and later. */
const GuideExample = () => {
  const [viewer, setViewer] = useState<Viewer>('joiner');
  const isLight = isThemeLight(useThemeContext().theme);

  return (
    <div className={styles.example}>
      <div className={styles.exampleTitle}>
        <Text variant="body-sm/medium" color="text-default">
          {intl.string(t.EXAMPLE)}
        </Text>
      </div>

      <img
        className={styles.picture}
        src={PICTURES[viewer][isLight ? 'light' : 'dark']}
        alt={intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_GUIDE_EXAMPLE_ALT)}
      />

      <SegmentedControl
        segments={[
          { id: 'joiner', label: intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_NEW_MEMBER_EXAMPLE) },
          { id: 'member', label: intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_EXISTING_MEMBER_EXAMPLE) },
        ]}
        selectedId={viewer}
        onSelect={setViewer}
      />
    </div>
  );
};

/** What's in the Server Guide. */
export const GuideStep = () => {
  const guild = useOpenGuild();

  useSaveOnLeave(guild, saveGuide);

  useEffect(() => {
    void client.onboarding.loadServerGuide(guild.id, { force: true }).catch(() => undefined);
  }, [guild.id]);

  return (
    <div className={styles.page}>
      <div className={styles.editor}>
        <Heading className={styles.title} variant="heading-lg/semibold">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_TITLE)}
        </Heading>

        <div className={styles.description}>
          <Text variant="body-sm/medium" color="text-default">
            {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_WELCOME_DESCRIPTION)}
          </Text>
        </div>

        <div className={styles.section}>
          <WelcomeSign guild={guild} />
        </div>

        <div className={styles.separator} />

        <Heading className={styles.title} variant="heading-lg/semibold">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_TODOS_TITLE)}
        </Heading>

        <div className={styles.description}>
          <Text variant="body-sm/medium" color="text-default">
            {intl.format(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_TODOS_DESCRIPTION, {})}
          </Text>
        </div>

        <div className={styles.section}>
          <TaskExample />
        </div>

        <TaskEditor guild={guild} />
        <div className={styles.separator} />

        <Heading className={styles.title} variant="heading-lg/semibold">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_RESOURCES_TITLE)}
        </Heading>

        <div className={styles.description}>
          <Text variant="body-sm/medium" color="text-default">
            {intl.string(t.GUILD_SETTINGS_ONBOARDING_HOME_SETTINGS_RESOURCES_DESCRIPTION)}
          </Text>

          <ul className={styles.perks}>
            {RESOURCE_PERKS.map((perk, index) => (
              <li key={index}>
                <Text tag="span" variant="body-sm/medium" color="text-default">
                  {intl.string(perk)}
                </Text>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.section}>
          <ResourceSuggestions guild={guild} />
          <ResourceEditor guild={guild} />
        </div>

        <div className={styles.separator} />
        <GuideBannerSection guild={guild} />
      </div>

      <GuideExample />
    </div>
  );
};
