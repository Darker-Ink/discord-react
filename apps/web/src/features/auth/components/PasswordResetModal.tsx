import type { PasswordResetMethod } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Modal, openModal, Text } from 'discord-mana';

export const openPasswordResetModal = (method: PasswordResetMethod, email: string) => {
  openModal(({ onClose, ...props }) =>
    method === 'one_time_login' ? (
      <Modal
        {...props}
        onClose={onClose}
        title={intl.string(t.ONE_TIME_LOGIN_INSTRUCTIONS_HEADER)}
        actions={[{ text: intl.string(t.OKAY), variant: 'primary', fullWidth: true, onClick: () => void onClose() }]}
      >
        <Text variant="body-md/normal">{intl.string(t.ONE_TIME_LOGIN_INSTRUCTIONS_BODY)}</Text>
      </Modal>
    ) : (
      <Modal
        {...props}
        onClose={onClose}
        title={intl.string(t.EMAIL_VERIFICATION_INSTRUCTIONS_HEADER)}
        subtitle={intl.format(t.EMAIL_VERIFICATION_INSTRUCTIONS_BODY, { email })}
        actions={[{ text: intl.string(t.OKAY), onClick: () => void onClose() }]}
      />
    ),
  );
};
