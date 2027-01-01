import { ChannelType } from 'discord-api-types/v10';
import { SearchableSelect, Stack } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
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
    toOption(NONE, intl.string(t.NONE)),
    toOption(CREATE_CHANNEL, intl.string(t.ENABLE_PUBLIC_MODAL_CREATE_CHANNEL)),
    ...channels
      .filter(({ type }) => type === ChannelType.GuildText)
      .map((channel) => toOption(channel.id, `#${channel.name}`)),
  ];

  const toChannelId = (selected: unknown) => (typeof selected === 'string' && selected !== NONE ? selected : null);
  const willMissAlerts = !value.updatesChannelId && !guild.safety_alerts_channel_id;

  return (
    <Stack gap={16}>
      <SearchableSelect
        label={intl.string(t.ENABLE_PUBLIC_MODAL_RULES_CHANNEL_TITLE)}
        description={intl.string(t.ENABLE_PUBLIC_MODAL_RULES_CHANNEL_HELP)}
        selectionMode="single"
        options={options}
        value={value.rulesChannelId ?? NONE}
        onSelectionChange={(selected: unknown) => onChange({ ...value, rulesChannelId: toChannelId(selected) })}
      />

      <SearchableSelect
        label={intl.string(t.GUILD_SETTINGS_COMMUNITY_MOD_CHANNEL_TITLE)}
        description={intl.string(t.GUILD_SETTINGS_COMMUNITY_MOD_CHANNEL_HELP)}
        helperText={
          willMissAlerts
            ? `${intl.string(t.OPTIONAL)} ${intl.string(t.GUILD_SETTINGS_COMMUNITY_NO_MODERATOR_CHANNEL_NOTICE)}`
            : intl.string(t.OPTIONAL)
        }
        selectionMode="single"
        options={options}
        value={value.updatesChannelId ?? NONE}
        onSelectionChange={(selected: unknown) => onChange({ ...value, updatesChannelId: toChannelId(selected) })}
      />
    </Stack>
  );
};
