import { intl, t } from '@discord/i18n';
import { Modal, Text } from 'discord-mana';
import { NumberStepper } from '@/shared/components/NumberStepper';
import styles from './QuantityStep.module.css';
import type { StepProps } from './types';

interface QuantityStepProps extends StepProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  onNext: () => void;
}

/** How many of the free boosts to use. */
export const QuantityStep = ({ value, max, onChange, onNext, onClose, transitionState }: QuantityStepProps) => (
  <Modal
    transitionState={transitionState}
    onClose={onClose}
    size="md"
    title={intl.string(t.PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_HEADER)}
    actions={[
      {
        variant: 'secondary',
        text: intl.string(t.PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_CANCEL),
        onClick: onClose,
      },
      { variant: 'primary', text: intl.string(t.PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_NEXT), onClick: onNext },
    ]}
  >
    <div className={styles.body}>
      <Text className={styles.description} variant="body-md/normal">
        {intl.string(t.PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_DESCRIPTION)}
      </Text>

      <div className={styles.quantity}>
        <NumberStepper value={value} min={1} max={max} onChange={onChange} />

        <Text className={styles.label} variant="body-md/normal">
          {intl.string(t.PREMIUM_GUILD_SUBSCRIBE_UNUSED_SLOTS_COUNTER)}
        </Text>
      </div>
    </div>
  </Modal>
);
