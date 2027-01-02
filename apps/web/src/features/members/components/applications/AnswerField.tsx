import { MaxLength, type VerificationField } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { BookCheckIcon, CircleCheckIcon, CircleXIcon, Text, TextArea, TextInput } from 'discord-mana';
import styles from './AnswerField.module.css';

const RulesAnswer = ({ hasAgreed }: { hasAgreed: boolean }) => (
  <div className={styles.rules}>
    <BookCheckIcon className={styles.icon} size="custom" width={16} height={16} color="currentColor" />

    <Text className={styles.text} variant="body-sm/medium">
      {intl.string(t.MEMBER_VERIFICATION_AGREED_TO_RULES)}
    </Text>

    {hasAgreed ? (
      <CircleCheckIcon size="sm" color="var(--green-360)" secondaryColor="var(--white)" />
    ) : (
      <CircleXIcon size="sm" color="var(--text-feedback-critical)" secondaryColor="var(--white)" />
    )}
  </div>
);

const Answer = ({ field }: { field: VerificationField }) => {
  const { field_type: type, label, response, choices } = field;
  const text = typeof response === 'string' ? response : '';

  switch (type) {
    case 'TEXT_INPUT':
      return <TextArea disabled aria-label={label} value={text} />;

    case 'PARAGRAPH':
      return <TextArea disabled autosize aria-label={label} maxLength={MaxLength.FormLongAnswer} value={text} />;

    case 'MULTIPLE_CHOICE':
      return <TextInput disabled aria-label={label} value={choices?.[Number(response ?? -1)] ?? ''} />;

    default:
      return null;
  }
};

/** A question, with what someone answered. */
export const AnswerField = ({ field }: { field: VerificationField }) => {
  return field.field_type === 'TERMS' ? (
    <RulesAnswer hasAgreed={Boolean(field.response)} />
  ) : (
    <div className={styles.question}>
      <Text className={styles.label} variant="body-sm/medium" color="text-muted">
        {field.label}
      </Text>

      <Answer field={field} />
    </div>
  );
};
