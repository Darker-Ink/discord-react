import { intl, t } from '@discord/i18n';
import { GuildDefaultMessageNotifications } from 'discord-api-types/v10';
import { RadioGroup } from 'discord-mana';
import { engagementDraft } from '@/features/server-settings/pages/engagement/lib/engagementValues';
import type { EngagementSectionProps } from '@/features/server-settings/pages/engagement/lib/sectionProps';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** From here on phones only hear about mentions. */
const LARGE_SERVER = 2500;

export const NotificationsSection = ({ guild, values, disabled }: EngagementSectionProps) => {
  const memberCount = useClientStore('memberCounts', ({ guilds }) => guilds[guild.id]?.total) ?? guild.member_count;

  return (
    <RadioGroup
      label={intl.string(t.FORM_LABEL_DEFAULT_NOTIFICATION_SETTINGS)}
      description={intl.string(t.GUILD_SETTINGS_DEFAULT_NOTIFICATION_SETTINGS_INTRO)}
      helperText={intl.string(t.GUILD_SETTINGS_DEFAULT_NOTIFICATION_SETTINGS_TIP)}
      value={values.default_message_notifications}
      disabled={disabled}
      options={[
        {
          value: GuildDefaultMessageNotifications.AllMessages,
          name: intl.string(t.FORM_LABEL_ALL_MESSAGES),

          desc:
            memberCount >= LARGE_SERVER
              ? intl.string(t.GUILD_SETTINGS_DEFAULT_NOTIFICATIONS_LARGE_GUILD_NOTIFY_ALL)
              : undefined,
        },
        {
          value: GuildDefaultMessageNotifications.OnlyMentions,
          name: intl.string(t.FORM_LABEL_ONLY_MENTIONS_PLAIN),
        },
      ]}
      onChange={(value) => engagementDraft.change({ default_message_notifications: value })}
    />
  );
};
