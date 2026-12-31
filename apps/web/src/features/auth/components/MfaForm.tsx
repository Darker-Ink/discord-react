import type { MfaChallenge, MfaMethod } from '@discord-react/core';
import { Slide, Slides } from 'discord-mana';
import { useState } from 'react';
import { useSmsCode } from '@/features/auth/hooks/useSmsCode';
import { AuthBox } from './AuthBox';
import { MfaCodeForm } from './MfaCodeForm';
import { MfaHeader } from './MfaHeader';
import { MfaMethodList } from './MfaMethodList';

const LIST = 'list';

interface MfaFormProps {
  challenge: MfaChallenge;
  onSubmit: (method: MfaMethod, code: string) => Promise<void>;
  onCancel: () => void;
}

/** A text message is only sent when the user asks for one, so SMS never opens by itself. */
const getFirstMethod = ([method]: MfaMethod[]): MfaMethod | null =>
  method === undefined || method === 'sms' ? null : method;

export const MfaForm = ({ challenge, onSubmit, onCancel }: MfaFormProps) => {
  // Null while the list of methods is open.
  const [method, setMethod] = useState(() => getFirstMethod(challenge.methods));

  // The last one that finished moving in.
  const [readySlide, setReadySlide] = useState<string>(method ?? LIST);

  const sms = useSmsCode(challenge);

  const selectMethod = (next: MfaMethod) => {
    setMethod(next);

    if (next === 'sms' && !sms.phone) {
      void sms.send();
    }
  };

  return (
    <AuthBox withoutPadding>
      <Slides width={480} activeSlide={method ?? LIST} onSlideReady={setReadySlide}>
        <Slide id={LIST}>
          <MfaHeader subtitle="This extra step shows it's really you." onClose={onCancel} />
          <MfaMethodList methods={challenge.methods} onSelect={selectMethod} />
        </Slide>

        {challenge.methods.map((id) => (
          <Slide key={id} id={id}>
            <MfaHeader subtitle={id === 'sms' ? sms.status : null} onClose={onCancel} />

            <MfaCodeForm
              method={id}
              sms={id === 'sms' ? sms : undefined}
              isReady={readySlide === id}
              onSubmit={(code) => onSubmit(id, code)}
              onOpenList={challenge.methods.length > 1 ? () => setMethod(null) : undefined}
            />
          </Slide>
        ))}
      </Slides>
    </AuthBox>
  );
};
