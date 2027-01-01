import { GuildFeature, hasFlag, hasGuildFeature } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { ChannelType, GuildSystemChannelFlags } from 'discord-api-types/v10';
import { FieldSet, Switch } from 'discord-mana';
import { engagementDraft } from '@/features/server-settings/pages/engagement/lib/engagementValues';
import type { EngagementSectionProps } from '@/features/server-settings/pages/engagement/lib/sectionProps';
import { ChannelSelect } from './ChannelSelect';

interface MessageKind {
  /** Turns it off. */
  flag: number;

  label: PlainMessage;
}

const KINDS: MessageKind[] = [
  { flag: GuildSystemChannelFlags.SuppressJoinNotifications, label: t.FORM_HELP_SYSTEM_CHANNEL_JOIN_MESSAGES },
  {
    flag: GuildSystemChannelFlags.SuppressJoinNotificationReplies,
    label: t.FORM_HELP_SYSTEM_CHANNEL_JOIN_MESSAGE_REPLIES,
  },
  {
    flag: GuildSystemChannelFlags.SuppressPremiumSubscriptions,
    label: t.FORM_HELP_SYSTEM_CHANNEL_PREMIUM_SUBSCRIPTION_MESSAGES,
  },
  {
    flag: GuildSystemChannelFlags.SuppressGuildReminderNotifications,
    label: t.FORM_HELP_SYSTEM_CHANNEL_GUILD_REMINDERS,
  },
];

const SUBSCRIPTION_KINDS: MessageKind[] = [
  {
    flag: GuildSystemChannelFlags.SuppressRoleSubscriptionPurchaseNotifications,
    label: t.FORM_HELP_SYSTEM_CHANNEL_ROLE_SUBSCRIPTION_PURCHASE_MESSAGES,
  },
  {
    flag: GuildSystemChannelFlags.SuppressRoleSubscriptionPurchaseNotificationReplies,
    label: t.FORM_HELP_SYSTEM_CHANNEL_ROLE_SUBSCRIPTION_PURCHASE_MESSAGE_REPLIES,
  },
];

/** Not in Discord's public documentation. */
const NO_HANGOUTS = 1 << 6;

const HANGOUT_KIND: MessageKind = {
  flag: NO_HANGOUTS,
  label: t.FORM_HELP_SYSTEM_CHANNEL_VOICE_HANGOUT_MESSAGES,
};

export const SystemMessagesSection = ({ guild, values, disabled }: EngagementSectionProps) => {
  const flags: number = values.system_channel_flags;
  const canSell = hasGuildFeature(guild, GuildFeature.CreatorMonetizableProvisional);

  // Few servers have these. Without them they only show to turn them on again.
  const kinds = [
    ...KINDS,
    ...SUBSCRIPTION_KINDS.filter(({ flag }) => canSell || hasFlag(flags, flag)),
    ...[HANGOUT_KIND].filter(({ flag }) => hasFlag(flags, flag)),
  ];

  return (
    <FieldSet
      label={intl.string(t.GUILD_SETTINGS_ENGAGEMENT_SYSTEM_MESSAGES)}
      description={intl.string(t.FORM_HELP_SYSTEM_CHANNEL_SWITCHES)}
    >
      {kinds.map(({ flag, label }) => (
        <Switch
          key={flag}
          label={intl.string(label)}
          checked={!hasFlag(flags, flag)}
          disabled={disabled || values.system_channel_id === null}
          onChange={(isOn) => engagementDraft.change({ system_channel_flags: isOn ? flags & ~flag : flags | flag })}
        />
      ))}

      <ChannelSelect
        layout="horizontal"
        label={intl.string(t.FORM_LABEL_SYSTEM_CHANNEL)}
        description={intl.string(t.FORM_HELP_SYSTEM_CHANNEL_SHORT)}
        guildId={guild.id}
        type={ChannelType.GuildText}
        noneLabel={t.NO_SYSTEM_CHANNEL}
        value={values.system_channel_id}
        disabled={disabled}
        onChange={(id) => engagementDraft.change({ system_channel_id: id })}
      />
    </FieldSet>
  );
};
