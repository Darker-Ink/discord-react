import { intl, t } from '@discord/i18n';
import { ChannelType } from 'discord-api-types/v10';
import { Select, Text } from 'discord-mana';
import {
  engagementDraft,
  type EngagementValues,
} from '@/features/server-settings/pages/engagement/lib/engagementValues';
import type { EngagementSectionProps } from '@/features/server-settings/pages/engagement/lib/sectionProps';
import { ChannelSelect } from './ChannelSelect';
import styles from './InactiveSection.module.css';

const HOUR = 3600;
const TIMEOUTS = [60, 300, 900, 1800, HOUR];

const formatTimeout = (seconds: number) => {
  return seconds < HOUR
    ? intl.formatToPlainString(t.DURATION_MINUTES, { minutes: seconds / 60 })
    : intl.formatToPlainString(t.DURATION_HOURS, { hours: seconds / HOUR });
};

/** Where people go who haven't spoken for a while. */
export const InactiveSection = ({ guild, values, disabled }: EngagementSectionProps) => (
  <div>
    <div className={styles.selects}>
      <div className={styles.half}>
        <ChannelSelect
          label={intl.string(t.FORM_LABEL_AFK_CHANNEL)}
          guildId={guild.id}
          type={ChannelType.GuildVoice}
          noneLabel={t.NO_AFK_CHANNEL}
          value={values.afk_channel_id}
          disabled={disabled}
          onChange={(id) => engagementDraft.change({ afk_channel_id: id })}
        />
      </div>

      <div className={styles.half}>
        <Select
          selectionMode="single"
          label={intl.string(t.FORM_LABEL_AFK_TIMEOUT)}
          value={String(values.afk_timeout)}
          options={TIMEOUTS.map((seconds) => ({
            id: String(seconds),
            value: String(seconds),
            label: formatTimeout(seconds),
          }))}
          disabled={disabled || values.afk_channel_id === null}
          onSelectionChange={(value) => {
            engagementDraft.change({ afk_timeout: Number(value) as EngagementValues['afk_timeout'] });
          }}
        />
      </div>
    </div>

    <Text variant="body-sm/medium" color="text-subtle">
      {intl.string(t.FORM_HELP_AFK_CHANNEL)}
    </Text>
  </div>
);
