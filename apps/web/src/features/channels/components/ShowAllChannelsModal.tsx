import { useState } from 'react';
import { ConfirmModal, type ModalRenderProps } from 'discord-mana';

interface ShowAllChannelsModalProps extends ModalRenderProps {
  onShowAll: () => unknown;

  /** Closed with "Don't show again" checked. */
  onDontShowAgain: () => void;
}

/** Channels can't be moved while some of them are filtered out. */
export const ShowAllChannelsModal = ({ onShowAll, onDontShowAgain, ...props }: ShowAllChannelsModalProps) => {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  return (
    <ConfirmModal
      {...props}
      title="Trying to reorder channels?"
      subtitle={
        <>
          Turn on <strong>Show All Channels</strong> in your server menu. You can reorder channels when this view is
          enabled.
        </>
      }
      confirmText="Take Me There"
      variant="primary"
      checkboxProps={{ checked: dontShowAgain, onChange: setDontShowAgain }}
      onConfirm={onShowAll}
      onCloseCallback={() => {
        if (dontShowAgain) {
          onDontShowAgain();
        }
      }}
    />
  );
};
