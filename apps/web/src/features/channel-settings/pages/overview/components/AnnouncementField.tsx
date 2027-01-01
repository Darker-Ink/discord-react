import { ChannelType, GuildFeature, hasGuildFeature, HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InlineNotice, Stack, Switch } from 'discord-mana';
import { useOverview } from '@/features/channel-settings/pages/overview/hooks/useOverview';
import { helpArticle } from '@/shared/lib/helpArticle';

/** Turns a text channel into one that others can follow, and back. */
export const AnnouncementField = () => {
  const { channel, guild, values, canManage, change } = useOverview();

  const canSwitch =
    (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement) &&
    hasGuildFeature(guild, GuildFeature.News) &&
    channel.id !== guild.rules_channel_id &&
    channel.id !== guild.public_updates_channel_id;

  return (
    canSwitch && (
      <Stack gap={4}>
        <Switch
          label={intl.string(t.FORM_LABEL_NEWS_CHANNEL)}
          description={intl.format(t.FORM_HELP_NEWS, {
            documentationLink: helpArticle(HelpArticle.AnnouncementChannels),
          })}
          checked={values.type === ChannelType.GuildAnnouncement}
          onChange={(isOn) => change({ type: isOn ? ChannelType.GuildAnnouncement : ChannelType.GuildText })}
          disabled={!canManage}
        />

        <InlineNotice type="info" message={intl.string(t.GUILD_PROFILE_ANNOUNCEMENT_CHANNEL_DISCLAIMER)} role="none" />
      </Stack>
    )
  );
};
