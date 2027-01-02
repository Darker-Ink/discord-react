import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { MaxLength, type SecurityKey } from '@discord/core';
import { client } from '@/shared/lib/client';

export interface RenameSecurityKeyModalProps extends ModalRenderProps {
  securityKey: SecurityKey;
}

export const RenameSecurityKeyModal = ({ securityKey, ...props }: RenameSecurityKeyModalProps) => {
  const [name, setName] = useState('');
  const form = useFormSubmit(() => client.account.renameSecurityKey(securityKey.id, name), props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      title={intl.string(t.TWO_FA_WEBAUTHN_RENAME)}
      submitText={intl.string(t.DONE)}
      canSubmit={name !== ''}
      input={
        <TextInput
          label={intl.string(t.TWO_FA_WEBAUTHN_RENAME_FORM_NEW_KEY)}
          aria-label={intl.string(t.TWO_FA_WEBAUTHN_RENAME_FORM_NEW_KEY)}
          required
          autoFocus
          placeholder={securityKey.name}
          minLength={1}
          maxLength={MaxLength.SecurityKeyName}
          value={name}
          error={form.fieldErrors.name ?? form.error}
          onChange={setName}
        />
      }
    />
  );
};
