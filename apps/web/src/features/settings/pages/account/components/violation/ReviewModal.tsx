import { ReviewReason } from '@discord/core';
import { ModalRoot, ModalSize, Slide, Slides, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useStanding } from '@/features/settings/pages/account/hooks/useStanding';
import { useViolation } from '@/features/settings/pages/account/hooks/useViolation';
import { ReviewConfirmSlide } from './ReviewConfirmSlide';
import { ReviewIntro } from './ReviewIntro';
import { ReviewReasonSlide } from './ReviewReasonSlide';
import { ReviewSentSlide } from './ReviewSentSlide';
import styles from './ReviewModal.module.css';

const WIDTH = 500;

interface ReviewModalProps extends ModalRenderProps {
  violationId: string;
}

/** Asks Discord to look at a decision again. */
export const ReviewModal = ({ violationId, transitionState, onClose }: ReviewModalProps) => {
  const [slide, setSlide] = useState('intro');
  const [reason, setReason] = useState<number>(ReviewReason.NotAViolation);
  const [note, setNote] = useState('');

  const violation = useViolation(violationId);
  const isInEurope = useStanding()?.is_dsa_eligible ?? false;

  if (!violation) {
    return null;
  }

  return (
    <ModalRoot transitionState={transitionState} size={ModalSize.DYNAMIC}>
      <div className={styles.modal}>
        <Slides activeSlide={slide} width={WIDTH}>
          <Slide id="intro">
            <ReviewIntro
              violation={violation}
              isInEurope={isInEurope}
              onNext={() => setSlide('reason')}
              onClose={onClose}
            />
          </Slide>

          <Slide id="reason">
            <ReviewReasonSlide
              reason={reason}
              note={note}
              isInEurope={isInEurope}
              onReasonChange={setReason}
              onNoteChange={setNote}
              onNext={() => setSlide('confirm')}
              onBack={() => setSlide('intro')}
              onClose={onClose}
            />
          </Slide>

          <Slide id="confirm">
            <ReviewConfirmSlide
              violation={violation}
              reason={reason}
              note={note}
              isInEurope={isInEurope}
              onNoteChange={setNote}
              onNext={() => setSlide('sent')}
              onBack={() => setSlide('reason')}
              onClose={onClose}
            />
          </Slide>

          <Slide id="sent">
            <ReviewSentSlide onDone={onClose} />
          </Slide>
        </Slides>
      </div>
    </ModalRoot>
  );
};
