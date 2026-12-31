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
import { STAGE_ARTWORK } from '@/features/stages/lib/artwork';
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
    title="Welcome to Stages!"
    actions={[{ text: 'Got it!', variant: 'primary', onClick: props.onClose }]}
  >
    <ul className={styles.tips}>
      <Tip icon={MicrophoneSlashIcon} color="var(--icon-feedback-critical)">
        Your mic will be muted unless you are invited to speak.
      </Tip>

      <Tip icon={PhoneHangUpIcon}>You can leave and rejoin anytime without making noise.</Tip>
      <Tip icon={HandRequestSpeakIcon}>Request to speak to join the conversation!</Tip>
    </ul>
  </ExpressiveModal>
);
