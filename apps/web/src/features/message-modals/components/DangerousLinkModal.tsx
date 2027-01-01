import { intl, t } from '@discord/i18n';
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
    title={intl.string(t.BAD_LINK_WARNING_TITLE_V2)}
    subtitle={intl.format(t.BAD_LINK_WARNING_BODY_V2, {})}
    actions={[{ text: intl.string(t.GO_BACK), onClick: props.onClose }]}
  >
    <LinkAddress url={url} isRound />
  </ExpressiveModal>
);
