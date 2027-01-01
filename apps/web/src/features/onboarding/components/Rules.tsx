import type { Guild, VerificationForm } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AdvancedScrollerThin, Button, Heading, Markdown, Text } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import type { TermsField } from '@/features/guilds/lib/verificationForm';
import { client } from '@/shared/lib/client';
import styles from './Rules.module.css';
import { StepCard } from './StepCard';

interface RulesProps {
  guild: Guild;
  form: VerificationForm;
  field: TermsField;
  isSending: boolean;
  onBack: () => void;
  onFinish: () => Promise<void>;
}

/** The server's rules. The user agrees to them once they got to the last one. */
export const Rules = ({ guild, form, field, isSending, onBack, onFinish }: RulesProps) => {
  const lastRef = useRef<HTMLLIElement>(null);
  const [isRead, setRead] = useState(field.response ?? false);
  const [isAgreeing, setAgreeing] = useState(false);
  const isBusy = isAgreeing || isSending;

  useEffect(() => {
    if (!lastRef.current) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setRead(true));

    observer.observe(lastRef.current);

    return () => observer.disconnect();
  }, []);

  const agree = async () => {
    setAgreeing(true);

    // The answers count either way. Discord asks for the rules again later when this fails.
    await client.joining.submitVerificationForm(guild.id, form, [{ ...field, response: true }]).catch(() => undefined);
    await onFinish();
    setAgreeing(false);
  };

  return (
    <StepCard
      help={intl.string(isRead ? t.MEMBER_VERIFICATION_READ_AGREE_RULES : t.MEMBER_VERIFICATION_MUST_READ_RULES)}
      action={
        <Button
          variant="primary"
          text={`${intl.string(t.FINISH)} 🎉`}
          disabled={!isRead || isBusy}
          loading={isBusy}
          onClick={() => void agree()}
        />
      }
      onBack={onBack}
    >
      <div className={styles.content}>
        <AdvancedScrollerThin className={styles.scroller}>
          <Text variant="body-sm/medium" color="text-muted">
            {intl.string(t.ONBOARDING_RULES_STEP)}
          </Text>

          <Heading variant="heading-xl/semibold">{intl.string(t.ONBOARDING_RULES_TITLE)}</Heading>

          <ol className={styles.rules}>
            {field.values.map((rule, index) => (
              <li key={index} ref={index === field.values.length - 1 ? lastRef : undefined} className={styles.rule}>
                <Text variant="body-sm/normal" color="text-muted">
                  {index + 1}.
                </Text>

                <Text className={styles.text} variant="body-sm/normal">
                  <Markdown preset="guildVerificationFormRule" content={rule} />
                </Text>
              </li>
            ))}
          </ol>
        </AdvancedScrollerThin>

        <div className={styles.fade} />
      </div>
    </StepCard>
  );
};
