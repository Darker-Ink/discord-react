import { Field, Modal, Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { useState, type SubmitEvent } from 'react';
import { saveFolder } from '@/features/guild-list/lib/editEntries';
import type { FolderEntry } from '@/features/guild-list/lib/entries';
import { DEFAULT_FOLDER_NAME } from '@/features/guild-list/lib/folderNames';
import { FolderColorPicker } from './FolderColorPicker';

const MAX_NAME_LENGTH = 32;

interface FolderSettingsProps extends ModalRenderProps {
  folder: FolderEntry;
}

export const FolderSettings = ({ folder, transitionState, onClose }: FolderSettingsProps) => {
  const [name, setName] = useState(folder.name);
  const [color, setColor] = useState(folder.color);

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    saveFolder(folder.id, { name: name.trim(), color });
    void onClose();
  };

  return (
    <form onSubmit={handleSubmit}>
      <Modal
        title="Folder Settings"
        transitionState={transitionState}
        onClose={onClose}
        actions={[{ variant: 'primary', text: 'Done', type: 'submit' }]}
      >
        <Stack gap={16}>
          <TextInput
            label="Folder Name"
            placeholder={DEFAULT_FOLDER_NAME}
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={setName}
            autoFocus
          />

          <Field label="Folder Color">
            <FolderColorPicker value={color} onChange={setColor} />
          </Field>
        </Stack>
      </Modal>
    </form>
  );
};
