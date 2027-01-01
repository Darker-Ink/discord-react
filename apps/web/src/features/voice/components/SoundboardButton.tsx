import type { Channel } from '@discord/core';
import { useRef } from 'react';
import { SoundboardPopout } from '@/features/soundboard';
import { PanelAction } from './PanelAction';

/** Plays sounds for everyone in the call. */
export const SoundboardButton = ({ channel }: { channel: Channel }) => {
  const ref = useRef<HTMLElement>(null);

  return (
    <SoundboardPopout channel={channel} targetRef={ref} isBeside>
      {({ icon, ...props }) => (
        <PanelAction {...props} innerRef={ref} aria-expanded={props.isOpen}>
          {icon}
        </PanelAction>
      )}
    </SoundboardPopout>
  );
};
