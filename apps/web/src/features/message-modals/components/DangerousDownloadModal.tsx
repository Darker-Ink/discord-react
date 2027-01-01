import { intl, t } from '@discord/i18n';
import { ExpressiveModal, type ModalRenderProps } from 'discord-mana';
import { DOWNLOAD_ARTWORK } from '@/shared/lib/artwork';
import { openLink } from '@/features/message-modals/lib/links';

interface DangerousDownloadModalProps extends ModalRenderProps {
  url: string;
}

export const DangerousDownloadModal = ({ url, ...props }: DangerousDownloadModalProps) => {
  const download = () => {
    openLink(url);
    props.onClose();
  };

  return (
    <ExpressiveModal
      {...props}
      gradientColor="blue"
      graphic={DOWNLOAD_ARTWORK}
      title={intl.string(t.SUSPICIOUS_DOWNLOAD_WARNING_TITLE)}
      subtitle={intl.string(t.SUSPICIOUS_DOWNLOAD_WARNING_BODY)}
      actions={[
        { text: intl.string(t.SUSPICIOUS_DOWNLOAD_WARNING_CANCEL), variant: 'primary', onClick: props.onClose },
        { text: intl.string(t.SUSPICIOUS_DOWNLOAD_WARNING_DOWNLOAD), variant: 'secondary', onClick: download },
      ]}
    />
  );
};
