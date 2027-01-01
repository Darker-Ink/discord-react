import { intl, t } from '@discord/i18n';
import { IconButton, Popout, SettingsIcon } from 'discord-mana';
import { useRef } from 'react';
import { ShareOptionsMenu } from './ShareOptionsMenu';

type ShareOptionsButtonProps = Omit<Parameters<typeof ShareOptionsMenu>[0], 'onClose'>;

export const ShareOptionsButton = (props: ShareOptionsButtonProps) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      align="right"
      renderPopout={({ closePopout }) => <ShareOptionsMenu {...props} onClose={closePopout} />}
    >
      {(triggerProps) => (
        <IconButton
          {...triggerProps}
          buttonRef={ref}
          variant="secondary"
          icon={SettingsIcon}
          aria-label={intl.string(t.OPTIONS)}
        />
      )}
    </Popout>
  );
};
