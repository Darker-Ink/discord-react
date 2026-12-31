import { ExpressiveModal, type ModalRenderProps } from 'discord-mana';
import { LinkAddress } from './LinkAddress';

const PICTURE =
  'https://cdn.discordapp.com/assets/content/971d3a140aa11a3830346a83266ea28b2f4e586e9b4f02eed4315538f6a9ebbe.svg';

interface DangerousLinkModalProps extends ModalRenderProps {
  url: string;
}

export const DangerousLinkModal = ({ url, ...props }: DangerousLinkModalProps) => (
  <ExpressiveModal
    {...props}
    gradientColor="blue"
    graphic={{ type: 'image', src: PICTURE }}
    title="Dangerous Website Ahead"
    subtitle={
      <>
        Heads up, this link goes to <strong>a known abusive domain</strong>. Websites like these might try to trick you
        into sharing personal information, steal your password, or install unwanted software on your device.
      </>
    }
    actions={[{ text: 'Go Back', onClick: props.onClose }]}
  >
    <LinkAddress url={url} />
  </ExpressiveModal>
);
