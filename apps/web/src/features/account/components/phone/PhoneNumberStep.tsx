import { useState } from 'react';
import { intl, t } from '@discord/i18n';
import { Stack, Text, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useFormSubmit } from '@/features/modals';
import { PhoneField, createPhoneNumber, formatPhoneNumber } from './PhoneField';

interface PhoneNumberStepProps extends ModalRenderProps {
  onSubmit: (phone: string) => Promise<void>;
}

export const PhoneNumberStep = ({ onSubmit, ...props }: PhoneNumberStepProps) => {
  const [phone, setPhone] = useState(createPhoneNumber);
  const form = useFormSubmit(() => onSubmit(formatPhoneNumber(phone)));

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      size="md"
      title={intl.string(t.PHONE_VERIFICATION_ADD_TITLE)}
      subtitle={intl.string(t.ENTER_PHONE_DESCRIPTION)}
      submitText={intl.string(t.SEND)}
      canSubmit={phone.number !== ''}
      cancelText={null}
    >
      <Stack gap={8}>
        <PhoneField
          value={phone}
          error={form.fieldErrors.phone ?? form.error}
          disabled={form.isPending}
          onChange={setPhone}
        />

        <Text variant="body-sm/normal">{intl.format(t.ENTER_PHONE_DESCRIPTION_NOTE, {})}</Text>
      </Stack>
    </FormModalFrame>
  );
};
