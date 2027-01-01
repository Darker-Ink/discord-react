import type { ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { createUserSettings } from '@/features/settings/lib/createUserSettings';
import { SettingsWindow } from './SettingsWindow';

interface UserSettingsModalProps extends ModalRenderProps {
  target: string;
}

export const UserSettingsModal = (props: UserSettingsModalProps) => {
  const [root] = useState(createUserSettings);

  return <SettingsWindow {...props} root={root} />;
};
