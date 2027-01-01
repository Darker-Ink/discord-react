import type { Channel, CommandOption, CommandValue } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandOptionType, Mention } from 'discord-mana';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useGuild, useMember, useUser } from '@/shared/hooks/useEntities';
import { getDisplayName } from '@/shared/lib/names';
import { UsedText } from './UsedText';
import styles from './UsedCommandPopout.module.css';

interface UsedValueProps {
  value: CommandValue;
  option: CommandOption | undefined;
  channel: Channel;
}

const ChannelName = ({ channel }: { channel: Channel }) => (
  <Mention className={styles.mention}>#{useChannelName(channel)}</Mention>
);

/** One thing that was filled in for a command. People, roles and channels that aren't known show as their id. */
export const UsedValue = ({ value: { type, value }, option, channel }: UsedValueProps) => {
  const { guild_id: guildId } = channel;
  const isMentionable = type === ApplicationCommandOptionType.MENTIONABLE;
  const id = value?.toString();
  const user = useUser(isMentionable || type === ApplicationCommandOptionType.USER ? id : undefined);
  const member = useMember(guildId, user?.id);
  const guild = useGuild(guildId);
  const role = isMentionable || type === ApplicationCommandOptionType.ROLE ? guild?.roles[id ?? ''] : undefined;
  const named = useChannel(type === ApplicationCommandOptionType.CHANNEL ? id : undefined);

  if (role) {
    return <Mention className={isMentionable ? undefined : styles.mention}>@{role.name}</Mention>;
  }

  if (user) {
    return (
      <Mention className={styles.mention} onClick={() => openFullProfile(user, guildId)}>
        @{getDisplayName(user, member)}
      </Mention>
    );
  }

  if (named) {
    return <ChannelName channel={named} />;
  }

  if (type === ApplicationCommandOptionType.ATTACHMENT) {
    return <UsedText color="text-strong">{intl.string(t.EXECUTED_COMMAND_POPOUT_ATTACHMENT_OPTION_VALUE)}</UsedText>;
  }

  const choices = option && 'choices' in option ? option.choices : undefined;

  const choice = choices?.find((candidate) => candidate.value === value) as
    { name: string; name_localized?: string } | undefined;

  return <UsedText color="text-strong">{choice?.name_localized ?? choice?.name ?? id}</UsedText>;
};
