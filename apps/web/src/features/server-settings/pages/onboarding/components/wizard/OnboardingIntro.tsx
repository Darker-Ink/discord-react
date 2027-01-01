import { intl, t, type PlainMessage } from '@discord/i18n';
import { AnnouncementsIcon, Button, Divider, ForumIcon, Heading, Text, TextIcon } from 'discord-mana';
import type { ReactNode } from 'react';
import { TaskCard, WelcomeCard } from '@/features/server-guide';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import picture from '@/features/server-settings/pages/onboarding/assets/onboarding-intro.svg';
import { moveStep } from '@/features/server-settings/pages/onboarding/lib/steps';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './OnboardingIntro.module.css';
import { PreviewItem } from './PreviewItem';

const ANSWERS = [
  {
    emoji: '🧙',
    name: t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_1_EMOJI,
    label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_1,
  },
  {
    emoji: '🎤',
    name: t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_2_EMOJI,
    label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_2,
  },
  {
    emoji: '👀',
    name: t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_3_EMOJI,
    label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_3,
  },
];

const CHANNELS = [
  { Icon: AnnouncementsIcon, label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_LANDING_1, isPicked: true },
  { Icon: TextIcon, label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_LANDING_2, isPicked: true },
  { Icon: TextIcon, label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_LANDING_3, isPicked: false },
  { Icon: ForumIcon, label: t.GUILD_ONBOARDING_UPSELL_PREVIEW_LANDING_4, isPicked: true },
];

const TASKS = [
  {
    title: t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_TODO_1_TITLE,
    place: t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_TODO_1_CHANNEL_NAME,
  },
  {
    title: t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_TODO_2_TITLE,
    place: t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_TODO_2_CHANNEL_NAME,
  },
];

interface PartProps {
  title: PlainMessage;
  text: PlainMessage;
  isPreviewLast?: boolean;

  /** An example of what it looks like. */
  children: ReactNode;
}

const Part = ({ title, text, isPreviewLast = false, children }: PartProps) => {
  const preview = <div className={styles.preview}>{children}</div>;

  return (
    <div className={styles.part}>
      {!isPreviewLast && preview}

      <div className={styles.text}>
        <Heading variant="heading-sm/semibold">{intl.string(title)}</Heading>
        <Text variant="body-sm/normal">{intl.string(text)}</Text>
      </div>

      {isPreviewLast && preview}
    </div>
  );
};

/** What onboarding is, before it's set up. */
export const OnboardingIntro = () => {
  const guild = useOpenGuild();
  const userId = useCurrentUser()?.id ?? '';

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={picture} width={288} height={192} alt="" />

        <div className={styles.headerText}>
          <Heading variant="heading-xl/semibold">{intl.string(t.GUILD_ONBOARDING_SETUP_LANDING_TITLE)}</Heading>
          <Text variant="body-md/normal">{intl.string(t.GUILD_ONBOARDING_SETUP_LANDING_SUBTITLE)}</Text>
        </div>

        <Button text={intl.string(t.CHECK_IT_OUT)} onClick={() => moveStep(guild.id, 'landing', 1)} />
      </div>

      <Divider />

      <div className={styles.parts}>
        <Part
          title={t.GUILD_ONBOARDING_SETUP_LANDING_CHANNELS_TITLE}
          text={t.GUILD_ONBOARDING_SETUP_LANDING_CHANNELS_SUBTITLE}
        >
          <Heading variant="heading-sm/semibold">
            {intl.string(t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_TITLE)}
          </Heading>

          <div className={styles.answers}>
            {ANSWERS.map(({ emoji, name, label }, index) => (
              <PreviewItem
                key={emoji}
                icon={
                  <span role="img" aria-label={intl.string(name)}>
                    {emoji}
                  </span>
                }
                label={intl.string(label)}
                isPicked={index === 0}
              />
            ))}
          </div>

          <Text variant="body-xs/normal">{intl.format(t.GUILD_ONBOARDING_UPSELL_PREVIEW_CHANNELS_SUBTITLE, {})}</Text>
        </Part>

        <Part
          title={t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_TITLE}
          text={t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_SUBTITLE}
          isPreviewLast
        >
          <WelcomeCard
            guildId={guild.id}
            authorId={userId}
            message={intl.string(t.GUILD_ONBOARDING_SETUP_LANDING_GUIDE_WELCOME_MESSAGE)}
          />

          {TASKS.map(({ title, place }, index) => (
            <TaskCard
              key={index}
              picture={
                <div className={styles.taskIcon}>
                  <TextIcon size="custom" width={20} height={20} color="currentColor" />
                </div>
              }
              title={intl.string(title)}
              subtitle={intl.string(place)}
              isCompleted
            />
          ))}
        </Part>

        <Part
          title={t.GUILD_ONBOARDING_SETUP_LANDING_ONBOARDING_TITLE}
          text={t.GUILD_ONBOARDING_SETUP_LANDING_ONBOARDING_SUBTITLE}
        >
          {CHANNELS.map(({ Icon, label, isPicked }, index) => (
            <PreviewItem
              key={index}
              icon={
                <Icon
                  className={styles.channelIcon}
                  size="custom"
                  width={16}
                  height={index === 0 ? 16 : 24}
                  color="currentColor"
                />
              }
              label={intl.string(label)}
              isPicked={isPicked}
              hasBox
            />
          ))}
        </Part>
      </div>
    </div>
  );
};
