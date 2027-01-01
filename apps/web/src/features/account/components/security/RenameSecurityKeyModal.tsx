import { useState } from 'react';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import type { SecurityKey } from '@discord-react/core';
import { client } from '@/shared/lib/client';

export interface RenameSecurityKeyModalProps extends ModalRenderProps {
  securityKey: SecurityKey;
}

export const RenameSecurityKeyModal = ({ securityKey, ...props }: RenameSecurityKeyModalProps) => {
  const [name, setName] = useState('');
  const form = useFormSubmit(() => client.account.renameSecurityKey(securityKey.id, name.trim()), props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      title="Rename your security key"
      submitText="Done"
      canSubmit={name.trim() !== ''}
      input={
        <TextInput
          label="New Key Name"
          required
          autoFocus
          placeholder={securityKey.name}
          maxLength={32}
          value={name}
          error={form.fieldErrors.name ?? form.error}
          onChange={setName}
        />
      }
    />
  );
};
