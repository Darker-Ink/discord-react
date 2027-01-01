import { ChannelType, getUserSetting, Permissions, type Channel } from '@discord/core';
import type { CommandMentionTarget } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { findCommand } from '@/features/commands/lib/findCommand';
import { pickCommand } from '@/features/commands/lib/pickCommand';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useChannel } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

interface ChannelCommandMentionProps extends CommandMentionTarget {
  channel: Channel;
}

const ChannelCommandMention = ({ channel, name, commandKey, render }: ChannelCommandMentionProps) => {
  const { id } = channel;
  const isUnderMedia = useChannel(channel.parent_id)?.type === ChannelType.GuildMedia;
  const canSend = useCanSend(channel);
  const { can } = usePermissions(id);

  const hasPlainInput = useClientStore('userSettings', ({ settings }) =>
    getUserSetting(settings, 'useLegacyChatInput'),
  );

  const commands = useClientStore('commands', (state) => state.commands);

  useEffect(() => void client.commands.loadForChannel(id), [id]);

  const isKnown = useMemo(
    () => findCommand(id, commandKey)?.command.untranslatedName === name,

    // It's made from what's in the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, commandKey, name, commands],
  );

  const canUse = canSend && can(Permissions.UseApplicationCommands) && !isUnderMedia && !hasPlainInput;

  return render(isKnown && canUse ? () => pickCommand(id, commandKey) : undefined);
};

/** A command that someone mentioned. A click puts it in the input, when the user can use it. */
export const CommandMention = (target: CommandMentionTarget) => {
  const { channelId } = useCurrentRoute();
  const channel = useChannel(target.channelId ?? channelId);

  return channel ? <ChannelCommandMention {...target} channel={channel} /> : target.render();
};
