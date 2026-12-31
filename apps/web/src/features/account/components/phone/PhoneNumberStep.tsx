import { useState } from 'react';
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
      title="Enter a phone number"
      subtitle="You will receive a text message with a verification code."
      submitText="Send"
      canSubmit={/\d/.test(phone.number)}
      cancelText={null}
    >
      <Stack gap={8}>
        <PhoneField
          value={phone}
          error={form.fieldErrors.phone ?? form.error}
          disabled={form.isPending}
          onChange={setPhone}
        />

        <Text variant="body-sm/normal">
          Your phone number can be used to verify <strong>one Discord account</strong> at a time and is only used for
          verification and login.
        </Text>
      </Stack>
    </FormModalFrame>
  );
};
