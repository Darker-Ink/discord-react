import { ALL_DECORATIONS, DecorationsContext, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { createUserSettings } from '@/features/settings/lib/createUserSettings';
import { SettingsWindow } from './SettingsWindow';

interface UserSettingsModalProps extends ModalRenderProps {
  target: string;
}

/** Everything is shown in here, like in the other settings. See `LayerFrame`. */
export const UserSettingsModal = (props: UserSettingsModalProps) => {
  const [root] = useState(createUserSettings);

  return (
    <DecorationsContext value={ALL_DECORATIONS}>
      <SettingsWindow {...props} root={root} />
    </DecorationsContext>
  );
};
