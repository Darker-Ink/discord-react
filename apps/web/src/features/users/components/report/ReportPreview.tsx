import type { ReactNode } from 'react';
import { GuildIcon, Heading, ScrollerThin, Stack, Text } from 'discord-mana';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { UserRow } from '@/shared/components/UserRow';
import styles from './ReportPreview.module.css';

type GuildSubject = Extract<ReportSubject, { guild: unknown }>;

const Selected = ({ what, children }: { what: string; children: ReactNode }) => (
  <Stack gap={8}>
    <Heading variant="heading-xs/medium" color="text-default">
      Selected {what}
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
    return { what: 'Event', name: subject.event.name };
  }

  if ('stage' in subject) {
    return { what: 'Stage', name: subject.stage.name };
  }

  return 'channel' in subject ? { what: 'Voice Channel', name: subject.channel.name } : { what: 'Server' };
};

/** What's being reported, to check that it's the right one. */
export const ReportPreview = ({ subject }: { subject: ReportSubject }) => {
  if ('message' in subject) {
    return (
      <Selected what="Message">
        <ScrollerThin className={styles.message}>
          <MessagePreview message={subject.message} />
        </ScrollerThin>
      </Selected>
    );
  }

  if ('user' in subject) {
    return (
      <Selected what="User">
        <UserRow className={styles.box} user={subject.user} size="md" />
      </Selected>
    );
  }

  if ('application' in subject) {
    return (
      <Selected what="App">
        <Text className={styles.box} variant="body-md/medium" color="text-strong">
          {subject.application.name}
        </Text>
      </Selected>
    );
  }

  const { what, name } = getPlace(subject);

  return (
    <Selected what={what}>
      <InGuild guild={subject.guild} name={name} />
    </Selected>
  );
};
