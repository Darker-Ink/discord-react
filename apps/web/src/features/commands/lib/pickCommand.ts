import { putCommandIntoEditor } from '@/features/composer/lib/openEditors';
import { client } from '@/shared/lib/client';
import { commandConfirms } from './commandConfirms';
import { findCommand } from './findCommand';

/** Puts a command in the input of a channel. Asks first when something is written there. */
export const pickCommand = (channelId: string, key: string) => {
  const pick = () => {
    const found = findCommand(channelId, key);

    if (found) {
      putCommandIntoEditor(channelId, found.command, found.section);
    }
  };

  if (client.stores.drafts.getState().drafts[channelId]?.message?.text) {
    void commandConfirms.replaceText.open({ channelId, onConfirm: pick });
  } else {
    pick();
  }
};
