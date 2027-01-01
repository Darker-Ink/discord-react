import type { Channel } from '@discord/core';
import { useRef } from 'react';
import { SoundboardPopout } from '@/features/soundboard';
import { HeldPopout } from './HeldPopout';
import { TrayButton } from './TrayButton';

/** Plays sounds for everyone in the call. */
export const SoundboardButton = ({ channel }: { channel: Channel }) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <SoundboardPopout channel={channel} targetRef={ref} wrap={(content) => <HeldPopout>{content}</HeldPopout>}>
      {(props) => (
        <div ref={ref}>
          <TrayButton {...props} />
        </div>
      )}
    </SoundboardPopout>
  );
};
