import { useState } from 'react';
import { Checkbox, Modal, Stack, type ModalRenderProps } from 'discord-mana';
import { openLink, splitLink, trustLink } from '@/features/message-modals/lib/links';
import { LinkAddress } from './LinkAddress';

interface LinkWarningModalProps extends ModalRenderProps {
  url: string;
}

export const LinkWarningModal = ({ url, ...props }: LinkWarningModalProps) => {
  const [shouldTrust, setShouldTrust] = useState(false);
  const { protocol, hostname, isApp } = splitLink(url);
  const { onClose } = props;

  const visit = () => {
    if (shouldTrust) {
      trustLink(url);
    }

    openLink(url);
    onClose();
  };

  return (
    <Modal
      {...props}
      size="md"
      title="Leaving Discord"
      subtitle={
        isApp ? (
          <>
            This link is trying to open <strong>an application on your device</strong>
          </>
        ) : (
          'This link is taking you to the following website'
        )
      }
      actions={[
        { text: 'Go Back', variant: 'secondary', onClick: onClose },
        { text: isApp ? 'Open Link' : 'Visit Site', variant: 'primary', onClick: visit },
      ]}
    >
      <Stack gap={12}>
        <LinkAddress url={url} />

        <Checkbox
          labelType="secondary"
          label={
            <>
              Trust <strong>{isApp ? protocol.replace(':', '') : hostname}</strong> links from now on
            </>
          }
          checked={shouldTrust}
          onChange={setShouldTrust}
        />
      </Stack>
    </Modal>
  );
};
