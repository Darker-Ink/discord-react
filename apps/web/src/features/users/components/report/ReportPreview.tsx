import { intl, t, type PlainMessage } from '@discord/i18n';
import type { ReactNode } from 'react';
import { GuildIcon, Heading, ScrollerThin, Stack, Text } from 'discord-mana';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { UserRow } from '@/shared/components/UserRow';
import styles from './ReportPreview.module.css';

type GuildSubject = Extract<ReportSubject, { guild: unknown }>;

interface SelectedProps {
  title: PlainMessage;
  children: ReactNode;
}

const Selected = ({ title, children }: SelectedProps) => (
  <Stack gap={8}>
    <Heading variant="heading-xs/medium" color="text-default">
      {intl.string(title)}
    </Heading>

    {children}
  </Stack>
);

const InGuild = ({ guild, name }: { guild: GuildSubject['guild']; name?: string }) => (
  <div className={styles.box}>
    <div className={styles.guild}>
      <GuildIcon guild={guild} size={name ? GuildIcon.Sizes.MINI : GuildIcon.Sizes.LARGE} />

      <Text variant={name ? 'body-sm/normal' : 'body-md/semibold'} color={name ? 'text-default' : 'text-strong'}>
        {guild.name}
      </Text>
    </div>

    {name && (
      <Text variant="body-md/semibold" color="text-strong">
        {name}
      </Text>
    )}
  </div>
);

const getPlace = (subject: GuildSubject) => {
  if ('event' in subject) {
    return { title: t.MOBILE_REPORTS_EVENT_PREVIEW_TITLE, name: subject.event.name };
  }

  if ('stage' in subject) {
    return { title: t.MOBILE_REPORTS_STAGE_CHANNEL_PREVIEW_TITLE, name: subject.stage.name };
  }

  if ('channel' in subject) {
    return { title: t.MOBILE_REPORTS_VOICE_CHANNEL_PREVIEW_TITLE, name: subject.channel.name };
  }

  const isFromDiscovery = subject.name === 'guild_discovery';

  return { title: isFromDiscovery ? t.REPORT_MODAL_SERVER_PREVIEW_HEADER : t.REPORTS_GUILD_PREVIEW_TITLE };
};

/** What's being reported, to check that it's the right one. */
export const ReportPreview = ({ subject }: { subject: ReportSubject }) => {
  if ('message' in subject) {
    return (
      <Selected title={t.MOBILE_REPORTS_MESSAGE_PREVIEW_TITLE}>
        <ScrollerThin className={styles.message}>
          <MessagePreview message={subject.message} />
        </ScrollerThin>
      </Selected>
    );
  }

  if ('user' in subject) {
    return (
      <Selected title={t.REPORTS_USER_PREVIEW_TITLE}>
        <UserRow className={styles.box} user={subject.user} size="md" />
      </Selected>
    );
  }

  if ('application' in subject) {
    return (
      <Selected title={t.REPORT_MODAL_APPLICATION_PREVIEW_HEADER}>
        <Text className={styles.box} variant="body-md/medium" color="text-strong">
          {subject.application.name}
        </Text>
      </Selected>
    );
  }

  const { title, name } = getPlace(subject);

  return (
    <Selected title={title}>
      <InGuild guild={subject.guild} name={name} />
    </Selected>
  );
};
