import { intl, t } from '@discord/i18n';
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
      title={intl.string(t.MASKED_LINK_ALERT_V2_HEADER)}
      subtitle={
        isApp
          ? intl.format(t.MASKED_LINK_ALERT_V2_WARNING_PROTOCOL, {})
          : intl.string(t.MASKED_LINK_ALERT_V2_WARNING_WEBSITE)
      }
      actions={[
        { text: intl.string(t.GO_BACK), variant: 'secondary', onClick: onClose },
        {
          text: isApp
            ? intl.string(t.MASKED_LINK_ALERT_V2_CONFIRM_PROTOCOL)
            : intl.string(t.MASKED_LINK_ALERT_V2_CONFIRM_WEBSITE),
          variant: 'primary',
          onClick: visit,
        },
      ]}
    >
      <Stack gap={12}>
        <LinkAddress url={url} />

        <Checkbox
          labelType="secondary"
          label={
            isApp
              ? intl.format(t.MASKED_LINK_ALERT_V2_TRUST_PROTOCOL, { protocol: protocol.replace(':', '') })
              : intl.format(t.MASKED_LINK_ALERT_V2_TRUST_WEBSITE, { domain: hostname })
          }
          checked={shouldTrust}
          onChange={setShouldTrust}
        />
      </Stack>
    </Modal>
  );
};
