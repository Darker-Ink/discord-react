import { Clickable, Popout } from 'discord-mana';
import { useRef, useState, type ReactNode } from 'react';
import { JoinPopout } from './JoinPopout';

/** Around the input of a channel where members can write. A click says how to become one. */
export const WriteToJoin = ({ guildId, children }: { guildId: string; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isShown, setShown] = useState(false);
  const close = () => setShown(false);

  return (
    <Popout
      targetElementRef={ref}
      shouldShow={isShown}
      onRequestClose={close}
      position="top"
      renderPopout={() => <JoinPopout guildId={guildId} reason="write" onClose={close} />}
    >
      {() => (
        <Clickable innerRef={ref} onClick={() => setShown(true)}>
          {children}
        </Clickable>
      )}
    </Popout>
  );
};
