import { intl, t } from '@discord/i18n';
import { closeModal, Modal, openModal } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Asks for a click when the browser doesn't play sound without one. It has to be there once for the whole app. */
export const SoundGate = () => {
  const isBlocked = useClientStore('voiceSettings', ({ isSoundBlocked }) => isSoundBlocked);

  useEffect(() => {
    if (!isBlocked) {
      return;
    }

    const key = openModal((props) => (
      <Modal
        {...props}
        title={intl.string(t.INTERACTION_REQUIRED_TITLE)}
        subtitle={intl.string(t.INTERACTION_REQUIRED_BODY)}
        actions={[
          {
            text: intl.string(t.OKAY),

            onClick: () => {
              void client.voice.allowSound();
              void props.onClose();
            },
          },
        ]}
      />
    ));

    return () => {
      closeModal(key);
    };
  }, [isBlocked]);

  return null;
};
