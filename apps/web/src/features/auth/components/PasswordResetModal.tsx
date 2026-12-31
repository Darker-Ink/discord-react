import type { PasswordResetMethod } from '@discord-react/core';
import { Modal, openModal } from 'discord-mana';

export const openPasswordResetModal = (method: PasswordResetMethod, email: string) => {
  const hasLoginLink = method === 'one_time_login';

  openModal(({ onClose, ...props }) => (
    <Modal
      {...props}
      onClose={onClose}
      title={hasLoginLink ? 'Check your email' : 'Instructions Sent'}
      subtitle={
        hasLoginLink ? (
          `We sent a link to ${email}. It opens Discord's website, where you can set a new password.`
        ) : (
          <>
            We sent instructions to change your password to <strong>{email}</strong>, please check both your inbox and
            spam folder.
          </>
        )
      }
      actions={[{ text: 'Okay', variant: 'primary', onClick: () => void onClose() }]}
    />
  ));
};
