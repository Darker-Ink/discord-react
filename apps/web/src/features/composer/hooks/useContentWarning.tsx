import { Popout } from 'discord-mana';
import { useCallback, useState, type RefObject } from 'react';
import { ContentWarningPopout } from '@/features/composer/components/ContentWarningPopout';
import type { ContentWarning } from '@/features/composer/lib/contentWarnings';

interface Question {
  warning: ContentWarning;
  answer: (shouldSend: boolean) => void;
}

/** Asks above the input whether something should really be sent. */
export const useContentWarning = (targetRef: RefObject<HTMLElement | null>) => {
  const [question, setQuestion] = useState<Question | null>(null);

  const askAboutWarning = useCallback((warning: ContentWarning) => {
    return new Promise<boolean>((resolve) => setQuestion({ warning, answer: resolve }));
  }, []);

  const answer = (shouldSend: boolean) => {
    question?.answer(shouldSend);
    setQuestion(null);
  };

  const warningPopout = (
    <Popout
      targetElementRef={targetRef}
      position="top"
      shouldShow={question !== null}
      onRequestClose={() => answer(false)}
      renderPopout={() => question && <ContentWarningPopout warning={question.warning} onAnswer={answer} />}
    >
      {() => null}
    </Popout>
  );

  return { askAboutWarning, warningPopout };
};
