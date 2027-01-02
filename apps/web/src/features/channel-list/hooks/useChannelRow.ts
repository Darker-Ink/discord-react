import { isCategory, type Channel } from '@discord/core';
import clsx from 'clsx';
import { useDraggedChannel, useDropSide } from '@/features/channel-list/lib/draggedChannel';
import { isSameKind } from '@/features/channel-list/lib/dropPlace';
import styles from '@/features/channel-list/components/ChannelDrag.module.css';

interface ChannelRowOptions {
  /** A voice channel with people has two rows, and the line goes around both. */
  part?: 'all' | 'name' | 'people';
}

/** For a row of a channel or category that can be moved, and that others can be dropped next to. */
export const useChannelRow = (channel: Channel, { part = 'all' }: ChannelRowOptions = {}) => {
  const side = useDropSide(channel.id);
  const dragged = useDraggedChannel();

  return {
    dragClassName: clsx(
      side === 'before' && part !== 'people' && styles.before,
      side === 'after' && part !== 'name' && styles.after,
      dragged && !isCategory(channel) && !isSameKind(dragged, channel) && styles.otherKind,
    ),

    dragProps: { draggable: part !== 'people', 'data-channel-row': channel.id },
  };
};
