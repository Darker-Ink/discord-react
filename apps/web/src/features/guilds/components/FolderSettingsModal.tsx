import { useState } from 'react';
import { Stack, TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ColorField } from '@/shared/components/ColorField';

const DEFAULT_FOLDER_COLOR = 0x5865f2;

export interface FolderSettings {
  name: string;

  /** Null is the default color. */
  color: number | null;
}

interface FolderSettingsModalProps extends ModalRenderProps {
  folder: FolderSettings;
  onSave: (folder: FolderSettings) => unknown;
}

export const FolderSettingsModal = ({ folder, onSave, ...modalProps }: FolderSettingsModalProps) => {
  const [name, setName] = useState(folder.name);
  const [color, setColor] = useState(folder.color);

  return (
    <FormModal
      {...modalProps}
      title="Folder Settings"
      submitText="Done"
      cancelText={null}
      onSubmit={() => onSave({ name, color })}
    >
      <Stack gap={16}>
        <TextInput
          label="Folder Name"
          placeholder="Server Folder"
          maxLength={32}
          value={name}
          onChange={setName}
          autoFocus
        />

        <ColorField label="Folder Color" value={color} onChange={setColor} defaultColor={DEFAULT_FOLDER_COLOR} />
      </Stack>
    </FormModal>
  );
};
