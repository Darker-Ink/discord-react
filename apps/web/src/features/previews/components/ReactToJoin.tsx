import { Popout } from 'discord-mana';
import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { JoinPopout } from './JoinPopout';

/** Around a reaction, in a server that the user only looks around in. A click says how to become a member. */
export const ReactToJoin = ({ guildId, children }: { guildId: string; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isShown, setShown] = useState(false);
  const close = () => setShown(false);

  // Before the reaction itself notices.
  const open = (event: MouseEvent) => {
    event.stopPropagation();
    setShown(!isShown);
  };

  return (
    <Popout
      targetElementRef={ref}
      shouldShow={isShown}
      onRequestClose={close}
      position="top"
      renderPopout={() => <JoinPopout guildId={guildId} reason="react" onClose={close} />}
    >
      {() => (
        <div ref={ref} onClickCapture={open}>
          {children}
        </div>
      )}
    </Popout>
  );
};
