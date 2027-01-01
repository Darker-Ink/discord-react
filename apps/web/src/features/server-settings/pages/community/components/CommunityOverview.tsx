import { GuildFeature, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChannelType } from 'discord-api-types/v10';
import { Button, Divider, Field, Heading, SearchableSelect, Stack, TextArea } from 'discord-mana';
import { getServerLanguages } from '@/features/server-settings/lib/serverLanguages';
import { disableCommunity } from '@/features/server-settings/lib/settingsConfirms';
import {
  communityDraft,
  leaveCommunity,
  type CommunityValues,
} from '@/features/server-settings/pages/community/lib/communityValues';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { canInGuild, getGuildChannels } from '@/shared/lib/guildData';
import { AdminTooltip } from './AdminTooltip';

interface CommunityOverviewProps {
  guild: Guild;
  values: CommunityValues;
}

const NONE = 'null';
const MAX_DESCRIPTION_LENGTH = 300;

const toOption = (value: string, label: string) => ({ id: value, value, label });
const toChannelId = (value: string | null | undefined) => (!value || value === NONE ? null : value);

const getChannelOptions = (guild: Guild) => {
  return getGuildChannels(guild.id)
    .filter((channel) => channel.type === ChannelType.GuildText && canInGuild(guild, Permissions.ViewChannel, channel))
    .map(({ id, name }) => toOption(id, `#${name}`));
};

export const CommunityOverview = ({ guild, values }: CommunityOverviewProps) => {
  const { can } = useGuildPermissions(guild.id);

  const isManager = can(Permissions.ManageGuild);
  const isAdmin = can(Permissions.Administrator);

  const channels = getChannelOptions(guild);
  const withNone = [toOption(NONE, intl.string(t.NONE)), ...channels];

  const willMissAlerts = !values.public_updates_channel_id && !values.safety_alerts_channel_id;

  const disable = () => {
    if (values.features.includes(GuildFeature.Discoverable)) {
      disableCommunity.open({ onConfirm: () => leaveCommunity(values) });
    } else {
      leaveCommunity(values);
    }
  };

  return (
    <Stack gap={24}>
      <Heading variant="heading-lg/semibold">{intl.string(t.GUILD_SETTINGS_COMMUNITY)}</Heading>

      <SearchableSelect
        selectionMode="single"
        layout="horizontal-responsive"
        label={intl.string(t.FORM_LABEL_DISCOVERY_RULES_CHANNEL)}
        description={intl.string(t.GUILD_SETTINGS_COMMUNITY_RULES_CHANNEL_HELP)}
        value={values.rules_channel_id ?? NONE}
        options={withNone}
        disabled={!isManager}
        onSelectionChange={(id: string | null | undefined) =>
          communityDraft.change({ rules_channel_id: toChannelId(id) })
        }
      />

      <Divider />

      <SearchableSelect
        selectionMode="single"
        layout="horizontal-responsive"
        label={intl.string(t.GUILD_SETTINGS_COMMUNITY_MOD_CHANNEL_TITLE)}
        description={intl.string(t.GUILD_SETTINGS_COMMUNITY_MOD_CHANNEL_HELP)}
        helperText={
          willMissAlerts
            ? `${intl.string(t.OPTIONAL)} ${intl.string(t.GUILD_SETTINGS_COMMUNITY_NO_MODERATOR_CHANNEL_NOTICE)}`
            : intl.string(t.OPTIONAL)
        }
        value={values.public_updates_channel_id ?? NONE}
        options={withNone}
        disabled={!isAdmin}
        onSelectionChange={(id: string | null | undefined) =>
          communityDraft.change({ public_updates_channel_id: toChannelId(id) })
        }
      />

      <Divider />

      <SearchableSelect
        selectionMode="single"
        layout="horizontal-responsive"
        label={intl.string(t.GUILD_ANTIRAID_SAFETY_CHANNEL_TITLE)}
        description={intl.string(t.GUILD_ANTIRAID_SAFETY_CHANNEL_DESCRIPTION)}
        value={values.safety_alerts_channel_id ?? undefined}
        options={channels}
        disabled={!isManager}
        onSelectionChange={(id: string | null | undefined) =>
          communityDraft.change({ safety_alerts_channel_id: toChannelId(id) })
        }
      />

      <Divider />

      <SearchableSelect
        selectionMode="single"
        layout="horizontal-responsive"
        label={intl.string(t.FORM_LABEL_SERVER_LANGUAGE)}
        description={intl.string(t.GUILD_SETTINGS_COMMUNITY_LOCALE_HELP)}
        value={values.preferred_locale as string}
        options={getServerLanguages()}
        disabled={!isManager}
        onSelectionChange={(code: string | null | undefined) => {
          communityDraft.change({ preferred_locale: code as CommunityValues['preferred_locale'] });
        }}
      />

      <Divider />

      <TextArea
        label={intl.string(t.FORM_LABEL_SERVER_DESCRIPTION)}
        description={intl.string(t.FORM_HELP_SERVER_DESCRIPTION)}
        placeholder={intl.string(t.SERVER_DESCIPTION_EMPTY)}
        value={values.description ?? ''}
        maxLength={MAX_DESCRIPTION_LENGTH}
        disabled={!isManager}
        onChange={(description) => communityDraft.change({ description })}
      />

      <Divider />

      <Field
        layout="horizontal"
        label={intl.string(t.GUILD_SETTINGS_COMMUNITY_DISABLE_COMMUNITY)}
        description={intl.string(t.GUILD_SETTINGS_COMMUNITY_DISABLE_COMMUNITY_DESCRIPTION)}
      >
        <AdminTooltip isAdmin={isAdmin}>
          <Button
            variant="critical-primary"
            size="sm"
            text={intl.string(t.GUILD_SETTINGS_COMMUNITY_DISABLE_COMMUNITY)}
            disabled={!isAdmin}
            onClick={disable}
          />
        </AdminTooltip>
      </Field>
    </Stack>
  );
};
