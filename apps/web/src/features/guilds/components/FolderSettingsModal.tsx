import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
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
      title={intl.string(t.SERVER_FOLDER_SETTINGS)}
      submitText={intl.string(t.DONE)}
      cancelText={null}
      onSubmit={() => onSave({ name, color })}
    >
      <Stack gap={16}>
        <TextInput
          label={intl.string(t.GUILD_FOLDER_NAME)}
          placeholder={intl.string(t.SERVER_FOLDER_PLACEHOLDER)}
          maxLength={MaxLength.FolderName}
          value={name}
          onChange={setName}
          autoFocus
        />

        <ColorField
          label={intl.string(t.GUILD_FOLDER_COLOR)}
          value={color}
          onChange={setColor}
          defaultColor={DEFAULT_FOLDER_COLOR}
        />
      </Stack>
    </FormModal>
  );
};
