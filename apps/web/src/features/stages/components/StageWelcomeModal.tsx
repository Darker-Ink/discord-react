import { intl, t } from '@discord-react/intl';
import type { ComponentType, ReactNode } from 'react';
import {
  ExpressiveModal,
  HandRequestSpeakIcon,
  MicrophoneSlashIcon,
  PhoneHangUpIcon,
  Text,
  type IconProps,
  type ModalRenderProps,
} from 'discord-mana';
import { STAGE_ARTWORK } from '@/shared/lib/artwork';
import styles from './StageWelcomeModal.module.css';

interface TipProps {
  icon: ComponentType<IconProps>;
  color?: IconProps['color'];
  children: ReactNode;
}

const Tip = ({ icon: Icon, color = 'currentColor', children }: TipProps) => (
  <li className={styles.tip}>
    <span className={styles.icon}>
      <Icon size="md" color={color} />
    </span>

    <Text variant="body-md/normal">{children}</Text>
  </li>
);

/** What to know when joining a stage for the first time. */
export const StageWelcomeModal = (props: ModalRenderProps) => (
  <ExpressiveModal
    {...props}
    graphic={STAGE_ARTWORK}
    title={intl.string(t.STAGE_CHANNEL_AUDIENCE_MODAL_TITLE)}
    actions={[{ text: intl.string(t.STAGE_CHANNEL_AUDIENCE_MODAL_ACTION), variant: 'primary', onClick: props.onClose }]}
  >
    <ul className={styles.tips}>
      <Tip icon={MicrophoneSlashIcon} color="var(--icon-feedback-critical)">
        {intl.string(t.STAGE_CHANNEL_AUDIENCE_MODAL_BULLET_1)}
      </Tip>

      <Tip icon={PhoneHangUpIcon}>{intl.string(t.STAGE_CHANNEL_AUDIENCE_MODAL_BULLET_2)}</Tip>
      <Tip icon={HandRequestSpeakIcon}>{intl.string(t.STAGE_CHANNEL_AUDIENCE_MODAL_BULLET_3)}</Tip>
    </ul>
  </ExpressiveModal>
);
