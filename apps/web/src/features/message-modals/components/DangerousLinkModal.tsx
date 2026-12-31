import { ExpressiveModal, type ModalRenderProps } from 'discord-mana';
import { WARNING_ARTWORK } from '@/shared/lib/artwork';
import { LinkAddress } from './LinkAddress';

interface DangerousLinkModalProps extends ModalRenderProps {
  url: string;
}

export const DangerousLinkModal = ({ url, ...props }: DangerousLinkModalProps) => (
  <ExpressiveModal
    {...props}
    gradientColor="blue"
    graphic={WARNING_ARTWORK}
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
