import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Dialog, Popout } from 'discord-mana';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { useOwnAudio } from '@/features/voice/hooks/useOwnAudio';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import { SOUNDBOARD } from '@/shared/lib/iconAnimations';
import { QuickSounds } from './QuickSounds';
import { SoundboardMenu } from './SoundboardMenu';
import { SoundPicker } from './SoundPicker';

/** In milliseconds. The mouse gets time to move over to what opened. */
const OPEN_DELAY = 200;
const CLOSE_DELAY = 300;

interface SoundboardButtonProps {
  label: string;
  icon: ReactNode;
  isOpen: boolean;
  isDisabled: boolean;
  onClick: () => void;
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

interface SoundboardPopoutProps {
  channel: Channel;
  targetRef: RefObject<HTMLElement | null>;
  children: (props: SoundboardButtonProps) => ReactNode;

  /** Opens next to the button instead of above it. */
  isBeside?: boolean;

  /** Goes around what opens. */
  wrap?: (content: ReactNode) => ReactNode;
}

/** The soundboard of a button: a few sounds while the mouse is on it, and all of them after a click. */
export const SoundboardPopout = ({
  channel,
  targetRef,
  children,
  isBeside = false,
  wrap = (content) => content,
}: SoundboardPopoutProps) => {
  const [view, setView] = useState<'quick' | 'full' | null>(null);

  /** It stays when the mouse leaves. */
  const [isPinned, setPinned] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isSelfDeaf = useClientStore('ownVoice', ({ selfDeaf }) => selfDeaf);
  const { state } = useOwnAudio();
  const { icon, hoverProps } = useHoverIcon(SOUNDBOARD);
  const isDisabled = Boolean(state?.mute || state?.suppress || state?.deaf || isSelfDeaf);
  const isOpen = view !== null && !isDisabled;

  const open = (next: 'quick' | 'full' | null, isStaying: boolean) => {
    clearTimeout(timerRef.current);
    setView(next);
    setPinned(isStaying);
  };

  const { openContextMenu, contextMenu } = useContextMenu((props) => (
    <SoundboardMenu {...props} guildId={channel.guild_id} onOpenSettings={() => open(null, false)} />
  ));

  const wait = (action: () => void, delay: number) => {
    clearTimeout(timerRef.current);

    if (!isPinned) {
      timerRef.current = setTimeout(action, delay);
    }
  };

  const enter = () => wait(() => setView((current) => current ?? 'quick'), OPEN_DELAY);
  const leave = () => wait(() => open(null, false), CLOSE_DELAY);

  const toggle = () => {
    if (!isDisabled) {
      open(isOpen && isPinned ? null : 'full', !(isOpen && isPinned));
    }
  };

  useShortcutTarget('toggleSoundboard', toggle);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const getLabel = () => {
    if (state?.mute) {
      return t.SOUNDBOARD_OPEN_SOUNDBOARD_ERROR_GUILD_MUTE;
    }

    if (state?.suppress) {
      return t.SOUNDBOARD_OPEN_SOUNDBOARD_ERROR_SUPPRESSED;
    }

    return isDisabled ? t.SOUNDBOARD_OPEN_SOUNBOARRD_ERROR_DEAFENED : t.SOUNDBOARD_OPEN_SOUNDBOARD;
  };

  return (
    <>
      <Popout
        targetElementRef={targetRef}
        shouldShow={isOpen}
        position={isBeside ? 'right' : 'top'}
        align={isBeside ? 'bottom' : 'center'}
        spacing={isBeside ? 8 : 16}
        animation={Popout.Animation.FADE}
        onRequestClose={() => open(null, false)}
        renderPopout={() =>
          wrap(
            <div onMouseEnter={enter} onMouseLeave={leave} onMouseDown={() => setPinned(true)}>
              {view === 'full' ? (
                <Dialog aria-label={intl.string(t.SOUNDBOARD)}>
                  <SoundPicker channel={channel} onOpenVolume={openContextMenu} />
                </Dialog>
              ) : (
                <QuickSounds channel={channel} onSeeAll={() => open('full', true)} />
              )}
            </div>,
          )
        }
      >
        {() =>
          children({
            label: intl.string(getLabel()),
            icon,
            isOpen,
            isDisabled,
            onClick: toggle,
            onContextMenu: openContextMenu,

            onMouseEnter: () => {
              hoverProps.onMouseEnter();
              enter();
            },

            onMouseLeave: () => {
              hoverProps.onMouseLeave();
              leave();
            },
          })
        }
      </Popout>

      {contextMenu}
    </>
  );
};
