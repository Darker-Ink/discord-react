import { isVoiceChannelFull, Permissions, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Popout, Tooltip } from 'discord-mana';
import { memo, useRef, useState } from 'react';
import { useChannelRow } from '@/features/channel-list/hooks/useChannelRow';
import { useUserDrop } from '@/features/channel-list/hooks/useUserDrop';
import { useVoiceNames } from '@/features/channel-list/hooks/useVoiceNames';
import type { ChannelItem } from '@/features/channel-list/lib/listItems';
import { getRowLabel } from '@/features/channel-list/lib/rowLabel';
import { renderVoiceInfo } from '@/features/channel-list/lib/voiceInfo';
import { findActiveEvent } from '@/features/events/lib/findActiveEvent';
import { clickVoiceChannel, VerificationPopout } from '@/features/voice';
import { ListRow } from '@/shared/components/ListRow';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { useVerificationGate } from '@/shared/hooks/useVerificationGate';
import { client } from '@/shared/lib/client';
import { getChannelIcon } from '@/shared/lib/channelIcon';
import { ChannelActions } from './ChannelActions';
import { ChannelName } from './ChannelName';
import styles from './ChannelRow.module.css';
import { DropHighlight } from './DropHighlight';
import { RowMenu } from './RowMenu';
import { VoiceSubtitleLine } from './VoiceSubtitleLine';

interface VoiceChannelRowProps extends ChannelItem {
  guild: Guild;
  isSelected: boolean;
  openChannelId: string | null;
  height: number;
}

/** A voice channel or stage. The first click joins it, the next one opens it. */
export const VoiceChannelRow = memo((props: VoiceChannelRowProps) => {
  const { channel, guild, states, subtitle, isSelected, isUnread, isMuted, mentionCount, openChannelId, height } =
    props;

  const { id } = channel;

  const rowRef = useRef<HTMLLIElement>(null);
  const [isPopoutOpen, setPopoutOpen] = useState(false);
  const [isHovered, setHovered] = useState(false);
  const names = useVoiceNames(guild.id, states);
  const gate = useVerificationGate(guild.id);
  const { can } = usePermissions(id);
  const { isOver, dropProps } = useUserDrop(channel);
  const { dragProps, dragClassName } = useChannelRow(channel, { part: states.length > 0 ? 'name' : 'all' });

  const isConnected = useClientStore('ownVoice', ({ channelId }) => channelId === id);
  const startedAt = useClientStore('voiceChannels', ({ info }) => info[guild.id]?.[id]?.startedAt ?? null);
  const hasStage = useClientStore('stageInstances', ({ stageInstances }) => id in stageInstances);

  const hasEvent = useClientStore(
    'scheduledEvents',
    (state) => findActiveEvent(state.scheduledEvents, id) !== undefined,
  );

  const isLive = hasStage || hasEvent || startedAt !== null;

  const isLocked = !can(Permissions.Connect);
  const isFull = !isConnected && isVoiceChannelFull(client.stores, client.permissions, channel);
  const { Icon, label } = getChannelIcon(channel, guild, isLocked);

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <RowMenu channelId={channel.id} guild={guild} onClose={onClose} />
  ));

  const click = () => {
    if (gate) {
      setPopoutOpen(true);
    } else {
      void clickVoiceChannel(channel, { openChannelId, hasMentions: mentionCount > 0 });
    }
  };

  return (
    <>
      <Popout
        targetElementRef={rowRef}
        position="right"
        spacing={17}
        shouldShow={isPopoutOpen}
        onRequestClose={() => setPopoutOpen(false)}
        renderPopout={() => <VerificationPopout guildId={guild.id} onClose={() => setPopoutOpen(false)} />}
      >
        {() => (
          <ListRow
            id={channel.id}
            rowRef={rowRef}
            className={clsx(
              isConnected && styles.connected,
              isSelected && styles.selected,
              isMuted && !isSelected && !isConnected && styles.muted,
              dragClassName,
            )}
            href={null}
            onClick={isLocked ? undefined : click}
            tooltip={isFull ? intl.string(t.UNABLE_TO_JOIN_CHANNEL_FULL) : null}
            dragProps={{ ...dragProps, ...dropProps }}
            label={getRowLabel({ channel, isUnread, mentionCount, names })}
            height={height}
            isSelected={isSelected}
            isUnread={isUnread && isConnected}
            isMuted={isMuted && !isConnected}
            onContextMenu={openContextMenu}
            onHoverChange={setHovered}
            subtitle={
              subtitle && (
                <VoiceSubtitleLine
                  channel={channel}
                  subtitle={subtitle}
                  isConnected={isConnected}
                  isHovered={isHovered}
                />
              )
            }
            leading={isOver && <DropHighlight part={states.length > 0 ? 'name' : 'all'} />}
            trailing={
              <ChannelActions
                channel={channel}
                isSelected={isSelected}
                isConnected={isConnected}
                isLocked={isLocked}
                info={renderVoiceInfo({ ...props, isLocked, startedAt })}
              />
            }
          >
            <Tooltip text={label} delay={500} ariaHidden>
              <Icon className={clsx(styles.icon, isLive && styles.live)} size="custom" color="currentColor" />
            </Tooltip>

            <ChannelName name={channel.name ?? ''} hasEvent={hasEvent} />
          </ListRow>
        )}
      </Popout>

      {contextMenu}
    </>
  );
});

VoiceChannelRow.displayName = 'VoiceChannelRow';
