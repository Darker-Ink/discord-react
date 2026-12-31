import { useState } from 'react';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { renameSecurityKey, type SecurityKey } from '@/features/account/lib/securityKeys';

export interface RenameSecurityKeyModalProps extends ModalRenderProps {
  securityKey: SecurityKey;
}

export const RenameSecurityKeyModal = ({ securityKey, ...props }: RenameSecurityKeyModalProps) => {
  const [name, setName] = useState('');
  const form = useFormSubmit(() => renameSecurityKey(securityKey.id, name.trim()), props.onClose);

  return (
    <AccountFormModal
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
