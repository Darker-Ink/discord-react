import type { Channel } from '@discord/core';
import { useState } from 'react';
import { TileMenu } from '@/features/call/components/TileMenu';
import type { OpenTileMenu, TileMenuOptions, TileParticipant } from '@/features/call/lib/types';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import type { Idle } from './useIdle';

interface Target extends TileMenuOptions {
  participant: TileParticipant;
}

/** The menus of the tiles in a call. Put `tileMenu` next to them. Nothing disappears while one is open. */
export const useTileMenu = (channel: Channel, hold: Idle['hold']) => {
  const [target, setTarget] = useState<Target | null>(null);

  const { openContextMenu, contextMenu } = useContextMenu((props) => {
    return target && <TileMenu {...target} {...props} channel={channel} hold={hold} onHide={target.onClose} />;
  });

  const openTileMenu: OpenTileMenu = (participant, event, options) => {
    setTarget({ participant, ...options });
    openContextMenu(event);
  };

  return { openTileMenu, tileMenu: contextMenu };
};
