import { isMuted, type Guild } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Text } from 'discord-mana';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { formatMuteEnd } from '@/shared/lib/formatMuteEnd';

export const GuildTooltip = ({ guild }: { guild: Guild }) => {
  const settings = useGuildSettings(guild.id);

  return (
    <>
      {guild.name}

      {isMuted(settings) && (
        <Text variant="body-xs/medium" color="text-muted">
          {formatMuteEnd(settings) ?? intl.string(t.FORM_LABEL_MUTED)}
        </Text>
      )}
    </>
  );
};
