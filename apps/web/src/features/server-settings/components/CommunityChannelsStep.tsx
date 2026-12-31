import { ChannelType } from 'discord-api-types/v10';
import { SearchableSelect, Stack } from 'discord-mana';
import {
  CREATE_CHANNEL,
  type CommunityChannels,
  type CommunityGuild,
} from '@/features/server-settings/lib/communitySetup';
import type { ChannelSummary } from '@/shared/lib/channels';

interface CommunityChannelsStepProps {
  guild: CommunityGuild;
  channels: ChannelSummary[];
  value: CommunityChannels;
  onChange: (value: CommunityChannels) => void;
}

const NONE = 'none';

const toOption = (value: string, label: string) => ({ id: value, value, label });

export const CommunityChannelsStep = ({ guild, channels, value, onChange }: CommunityChannelsStepProps) => {
  const options = [
    toOption(NONE, 'None'),
    toOption(CREATE_CHANNEL, 'Create one for me'),
    ...channels
      .filter(({ type }) => type === ChannelType.GuildText)
      .map((channel) => toOption(channel.id, `#${channel.name}`)),
  ];

  const toChannelId = (selected: unknown) => (typeof selected === 'string' && selected !== NONE ? selected : null);
  const willMissAlerts = !value.updatesChannelId && !guild.safety_alerts_channel_id;

  return (
    <Stack gap={16}>
      <SearchableSelect
        label="Rules or Guidelines Channel"
        description="Optionally select a channel for your server rules or guidelines, or choose None."
        selectionMode="single"
        options={options}
        value={value.rulesChannelId ?? NONE}
        onSelectionChange={(selected: unknown) => onChange({ ...value, rulesChannelId: toChannelId(selected) })}
      />

      <SearchableSelect
        label="Community Updates Channel"
        description="This is the channel where Discord will send relevant updates for Community admins and moderators. As some info might be sensitive, we recommend selecting a role-restricted channel."
        helperText={
          willMissAlerts
            ? "Optional. Without a moderator channel, raid alerts and lockdown notices won't be delivered."
            : 'Optional'
        }
        selectionMode="single"
        options={options}
        value={value.updatesChannelId ?? NONE}
        onSelectionChange={(selected: unknown) => onChange({ ...value, updatesChannelId: toChannelId(selected) })}
      />
    </Stack>
  );
};
