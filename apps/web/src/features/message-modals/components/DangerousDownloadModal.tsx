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
      title="Potential Dangerous Download"
      subtitle="Woah there! While programs downloaded from the internet may be beneficial, this type of file can damage your device or steal your personal data. Make sure to only run executables from developers that you trust!"
      actions={[
        { text: 'Close', variant: 'primary', onClick: props.onClose },
        { text: 'Continue to download', variant: 'secondary', onClick: download },
      ]}
    />
  );
};
