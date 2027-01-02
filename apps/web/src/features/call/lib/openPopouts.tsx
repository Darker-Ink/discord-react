import { parseStreamKey, type Channel } from '@discord/core';
import { CallPopout } from '@/features/call/components/CallPopout';
import { TilePopout } from '@/features/call/components/TilePopout';
import { openPopoutWindow } from '@/features/popout-windows';
import { client } from '@/shared/lib/client';
import { CALL_WINDOW, getTileWindow } from './callWindows';
import type { TileParticipant } from './types';

/** In pixels. */
const SIZE = { width: 854, height: 480 };

/** Shows the whole call in its own window. */
export const openCallPopout = ({ id }: Channel) =>
  openPopoutWindow({
    key: CALL_WINDOW,
    kind: 'call',
    channelId: id,
    ...SIZE,
    render: () => <CallPopout channelId={id} />,
  });

/** Moves someone, or their screen, out of the call into a window of their own. */
export const openTilePopout = ({ id: channelId }: Channel, { id, kind }: TileParticipant) => {
  if (kind === 'stream') {
    client.streams.watch(parseStreamKey(id), { isAdded: true });
  }

  if (client.stores.callParticipants.getState().calls[channelId]?.focusedId === id) {
    client.voice.setFocus(channelId, null);
  }

  openPopoutWindow({
    key: getTileWindow(channelId, id),
    kind: 'tile',
    channelId,
    ...SIZE,
    render: () => <TilePopout channelId={channelId} participantId={id} />,
  });
};
