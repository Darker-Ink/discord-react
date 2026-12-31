import { ExpressiveModal, type ModalRenderProps } from 'discord-mana';
import { openLink } from '@/features/message-modals/lib/links';

const PICTURE =
  'https://cdn.discordapp.com/assets/content/40db7db5eefbabf36afe02e04e420d2306c57a91a34bebb7da82ca6bee9a8b2a.svg';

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
      graphic={{ type: 'image', src: PICTURE }}
      title="Potential Dangerous Download"
      subtitle="Woah there! While programs downloaded from the internet may be beneficial, this type of file can damage your device or steal your personal data. Make sure to only run executables from developers that you trust!"
      actions={[
        { text: 'Close', variant: 'primary', onClick: props.onClose },
        { text: 'Continue to download', variant: 'secondary', onClick: download },
      ]}
    />
  );
};
