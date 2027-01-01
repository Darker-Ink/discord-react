import { MaxLength } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { RadioGroup, Text, TextArea, TextInput } from 'discord-mana';
import type { VerificationField } from '@/features/guilds/lib/verificationForm';
import styles from './FormField.module.css';
import { RulesField } from './RulesField';

interface FormFieldProps {
  field: VerificationField;
  onChange: (field: VerificationField) => void;
  autoFocus?: boolean;
}

const FieldControl = ({ field, onChange, autoFocus }: FormFieldProps) => {
  switch (field.field_type) {
    case 'TERMS':
      return <RulesField field={field} onChange={onChange} />;

    case 'TEXT_INPUT':
      return (
        <TextInput
          aria-label={field.label}
          placeholder={intl.string(t.MEMBER_VERIFICATION_ANSWER_PLACEHOLDER)}
          maxLength={MaxLength.FormShortAnswer}
          value={field.response ?? ''}
          onChange={(response) => onChange({ ...field, response })}
          autoFocus={autoFocus}
        />
      );

    case 'PARAGRAPH':
      return (
        <TextArea
          aria-label={field.label}
          placeholder={intl.string(t.MEMBER_VERIFICATION_ANSWER_PLACEHOLDER)}
          maxLength={MaxLength.FormLongAnswer}
          autosize
          showCharacterCount
          showRemainingCharacterCount
          value={field.response ?? ''}
          onChange={(response) => onChange({ ...field, response })}
          autoFocus={autoFocus}
        />
      );

    case 'MULTIPLE_CHOICE':
      return (
        <RadioGroup
          label={field.label}
          hideLabel
          options={field.choices.map((name, value) => ({ name, value: String(value) }))}
          value={field.response === undefined ? undefined : String(field.response)}
          onChange={(value) => onChange({ ...field, response: Number(value) })}
        />
      );
  }
};

/** One question, or the rules to agree to. */
export const FormField = (props: FormFieldProps) => (
  <div className={styles.field}>
    <Text className={styles.label} variant="body-md/normal" color="text-strong">
      {props.field.field_type === 'TERMS' ? intl.string(t.SERVER_DISCOVERY_AGREE_TO_RULES) : props.field.label}
    </Text>

    <FieldControl {...props} />
  </div>
);
