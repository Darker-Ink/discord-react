import type { PasswordResetMethod } from '@discord-react/core';
import { Modal, openModal, Text } from 'discord-mana';

export const openPasswordResetModal = (method: PasswordResetMethod, email: string) => {
  openModal(({ onClose, ...props }) =>
    method === 'one_time_login' ? (
      <Modal
        {...props}
        onClose={onClose}
        title="Check your email for a login link"
        actions={[{ text: 'Okay', variant: 'primary', fullWidth: true, onClick: () => void onClose() }]}
      >
        <Text variant="body-md/normal">Tap the link in your email to sign in instantly — no password needed.</Text>
      </Modal>
    ) : (
      <Modal
        {...props}
        onClose={onClose}
        title="Instructions Sent"
        subtitle={
          <>
            We sent instructions to change your password to <strong>{email}</strong>, please check both your inbox and
            spam folder.
          </>
        }
        actions={[{ text: 'Okay', variant: 'primary', onClick: () => void onClose() }]}
      />
    ),
  );
};
