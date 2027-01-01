import { intl, t } from '@discord/i18n';
import { Heading, type ModalRenderProps } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { Confetti } from '@/shared/components/Confetti';
import { GreenProgress } from './GreenProgress';
import styles from './TasksDoneModal.module.css';

/** In milliseconds after it opened. */
const FILL_TIME = 200;
const CONFETTI_TIME = 700;
const CLOSE_TIME = 2000;

interface TasksDoneModalProps extends ModalRenderProps {
  taskCount: number;
}

/** Shown for two seconds after the last task. */
export const TasksDoneModal = ({ taskCount, onClose }: TasksDoneModalProps) => {
  const centerRef = useRef<HTMLDivElement>(null);
  const [isFull, setIsFull] = useState(false);
  const [hasConfetti, setHasConfetti] = useState(false);

  useEffect(() => {
    const timers = [
      setTimeout(() => setIsFull(true), FILL_TIME),
      setTimeout(() => setHasConfetti(true), CONFETTI_TIME),
      setTimeout(onClose, CLOSE_TIME),
    ];

    return () => timers.forEach(clearTimeout);
  }, [onClose]);

  return (
    <div>
      <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
        {intl.format(t.MEMBER_ACTION_COMPLETE_MODAL_TEXT_WITH_COUNT, { count: taskCount })}
      </Heading>

      <GreenProgress size="md" percent={isFull ? 100 : ((taskCount - 1) / taskCount) * 100} />
      <div ref={centerRef} className={styles.center} />
      {hasConfetti && <Confetti targetRef={centerRef} count={12} spread={5} />}
    </div>
  );
};
