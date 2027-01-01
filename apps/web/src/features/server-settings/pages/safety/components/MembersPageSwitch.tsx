import { ClientGuildFeature } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { InlineNotice, Stack, Switch } from 'discord-mana';
import { useState } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { changeFeature, hasFeature, saveQuietly } from '@/features/server-settings/pages/safety/lib/saveSafety';

/** Shows the page of the members in the channel list. */
export const MembersPageSwitch = () => {
  const guild = useOpenGuild();
  const [isOn, setIsOn] = useState(() => hasFeature(guild, ClientGuildFeature.MembersPage));

  const change = (next: boolean) => {
    setIsOn(next);
    saveQuietly(guild.id, { features: changeFeature(guild, ClientGuildFeature.MembersPage, next) });
  };

  return (
    <Stack gap={12}>
      <Switch
        label={intl.string(t.GUILD_SETTINGS_SAFETY_ENABLE_MODERATION_EXPERIENCE)}
        description={intl.string(t.GUILD_SETTINGS_SAFETY_ENABLE_MODERATION_EXPERIENCE_DESCRIPTION)}
        badge="beta"
        checked={isOn}
        onChange={change}
      />

      <InlineNotice
        type="info"
        role="none"
        message={intl.string(t.GUILD_SETTINGS_SAFETY_MODERATION_EXPERIENCE_IN_COMMUNITY)}
      />
    </Stack>
  );
};
