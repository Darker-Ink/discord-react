import { intl, t, type PlainMessage } from '@discord/i18n';
import type { ReactNode } from 'react';
import { Avatar, GuildIcon, ScrollerThin, Text, VoiceNormalIcon, getDefaultAvatarURL } from 'discord-mana';
import type { ReportElement } from '@/features/users/lib/report/reportMenu';
import type { ReportSubject } from '@/features/users/lib/report/reportSubject';
import { MessagePreview } from '@/shared/components/MessagePreview';
import { getUserTag, type Person } from '@/shared/lib/names';
import styles from './ReportPreview.module.css';
import { ReportSection } from './ReportSection';

type GuildSummary = Extract<ReportSubject, { guild: unknown }>['guild'];

interface InGuildProps {
  guild: GuildSummary;
  name: string;
}

const InGuild = ({ guild, name }: InGuildProps) => (
  <div className={styles.box}>
    <div className={styles.guildAbove}>
      <GuildIcon guild={guild} size={GuildIcon.Sizes.MINI} />
      <Text variant="body-sm/normal">{guild.name}</Text>
    </div>

    <Text variant="body-md/semibold" color="text-strong">
      {name}
    </Text>
  </div>
);

const GuildCard = ({ guild }: { guild: GuildSummary }) => (
  <div className={styles.card}>
    <GuildIcon guild={guild} size={GuildIcon.Sizes.LARGE} />

    <Text variant="body-md/semibold" color="text-strong">
      {guild.name}
    </Text>
  </div>
);

const UserCard = ({ user }: { user: Person }) => (
  <div className={styles.card}>
    <Avatar size="SIZE_40" src={getDefaultAvatarURL(user, 40)} aria-label={user.username} />

    <div>
      {user.global_name && (
        <Text variant="body-md/semibold" color="text-strong">
          {user.global_name}
        </Text>
      )}

      <Text variant="body-sm/normal">{getUserTag(user)}</Text>
    </div>
  </div>
);

const CallCard = ({ guild, name }: InGuildProps) => (
  <div className={styles.card}>
    <GuildIcon guild={guild} size={GuildIcon.Sizes.MEDIUM} />

    <div className={styles.call}>
      <div className={styles.channel}>
        <VoiceNormalIcon size="xs" color="currentColor" className={styles.icon} />

        <Text variant="body-sm/semibold" color="text-strong" lineClamp={1}>
          {name}
        </Text>
      </div>

      <Text variant="body-xs/medium" color="text-muted" lineClamp={1}>
        {guild.name}
      </Text>
    </div>
  </div>
);

interface ReportPreviewProps {
  /** What the menu wants to show. Nothing comes up when something else is reported. */
  type: ReportElement['type'];

  subject: ReportSubject;
}

/** What's being reported, to check that it's the right one. */
export const ReportPreview = ({ type, subject }: ReportPreviewProps) => {
  const render = (title: PlainMessage, preview: ReactNode) => (
    <ReportSection title={intl.string(title)}>{preview}</ReportSection>
  );

  if (type === 'message_preview' && 'message' in subject) {
    return render(
      t.MOBILE_REPORTS_MESSAGE_PREVIEW_TITLE,
      <ScrollerThin className={styles.message}>
        <MessagePreview isPlain message={subject.message} />
      </ScrollerThin>,
    );
  }

  if (type === 'user_preview' && 'user' in subject) {
    return render(t.REPORTS_USER_PREVIEW_TITLE, <UserCard user={subject.user} />);
  }

  if (type === 'guild_preview' && subject.name === 'guild') {
    return render(t.REPORTS_GUILD_PREVIEW_TITLE, <GuildCard guild={subject.guild} />);
  }

  if (type === 'guild_discovery_preview' && subject.name === 'guild_discovery') {
    return render(t.REPORT_MODAL_SERVER_PREVIEW_HEADER, <GuildCard guild={subject.guild} />);
  }

  if (type === 'channel_preview' && 'channel' in subject) {
    return render(
      t.MOBILE_REPORTS_VOICE_CHANNEL_PREVIEW_TITLE,
      <CallCard guild={subject.guild} name={subject.channel.name} />,
    );
  }

  if (type === 'channel_preview' && 'stage' in subject) {
    return render(
      t.MOBILE_REPORTS_STAGE_CHANNEL_PREVIEW_TITLE,
      <InGuild guild={subject.guild} name={subject.stage.name} />,
    );
  }

  if (type === 'guild_scheduled_event_preview' && 'event' in subject) {
    return render(t.MOBILE_REPORTS_EVENT_PREVIEW_TITLE, <InGuild guild={subject.guild} name={subject.event.name} />);
  }

  if (type === 'app_preview' && 'application' in subject) {
    return render(
      t.REPORT_MODAL_APPLICATION_PREVIEW_HEADER,
      <Text className={styles.box} variant="body-md/medium" color="text-strong">
        {subject.application.name}
      </Text>,
    );
  }

  return null;
};
