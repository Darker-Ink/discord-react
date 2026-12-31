import type { MfaChallenge, MfaMethod } from '@discord-react/core';
import { CloseButton, Heading } from 'discord-mana';
import { useState } from 'react';
import { useSmsCode } from '@/features/auth/hooks/useSmsCode';
import boxStyles from './AuthBox.module.css';
import { MfaCodeForm } from './MfaCodeForm';
import styles from './MfaForm.module.css';
import { MfaMethodList } from './MfaMethodList';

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

  const sms = useSmsCode(challenge);

  const selectMethod = (next: MfaMethod) => {
    setMethod(next);

    if (next === 'sms' && !sms.phone) {
      void sms.send();
    }
  };

  const subtitle = method === 'sms' ? sms.status : method === null && "This extra step shows that it's really you.";

  return (
    <section className={boxStyles.box}>
      <header className={styles.header}>
        <Heading variant="heading-xl/semibold" color="text-strong">
          Multi-Factor Authentication
        </Heading>

        {subtitle && <Heading variant="heading-lg/semibold">{subtitle}</Heading>}

        <div className={styles.close}>
          <CloseButton aria-label="Back to login" onClick={onCancel} />
        </div>
      </header>

      {method === null ? (
        <MfaMethodList methods={challenge.methods} onSelect={selectMethod} />
      ) : (
        <MfaCodeForm
          key={method}
          method={method}
          sms={method === 'sms' ? sms : undefined}
          onSubmit={(code) => onSubmit(method, code)}
          onOpenList={challenge.methods.length > 1 ? () => setMethod(null) : undefined}
        />
      )}
    </section>
  );
};
