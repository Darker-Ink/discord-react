import { useRef } from 'react';
import { IconButton, Menu, MenuItem, Popout, UnsendIcon } from 'discord-mana';
import { intl, t } from '@discord-react/intl';

/** Asks once more with a menu, since it can't be undone. */
export const ResetEditsButton = ({ onReset }: { onReset: () => void }) => {
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <Popout
      targetElementRef={buttonRef}
      position="bottom"
      align="right"
      renderPopout={({ closePopout }) => (
        <Menu
          navId="reset-emoji"
          aria-label={intl.string(t.EMOJI_STUDIO_RESET_MENU_TRIGGER)}
          onClose={closePopout}
          onSelect={closePopout}
        >
          <MenuItem id="reset" color="danger" label={intl.string(t.EMOJI_STUDIO_RESET_ACTION_TITLE)} action={onReset} />
        </Menu>
      )}
    >
      {({ onClick }) => (
        <IconButton
          buttonRef={buttonRef}
          type="button"
          variant="icon-only"
          icon={UnsendIcon}
          aria-label={intl.string(t.EMOJI_STUDIO_RESET_MENU_TRIGGER)}
          onClick={onClick}
        />
      )}
    </Popout>
  );
};
