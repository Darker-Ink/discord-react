import { intl, t } from '@discord-react/intl';
import { Checkbox, Markdown, Text } from 'discord-mana';
import type { TermsField } from '@/features/guilds/lib/verificationForm';
import styles from './RulesField.module.css';

interface RulesFieldProps {
  field: TermsField;
  onChange: (field: TermsField) => void;
}

export const RulesField = ({ field, onChange }: RulesFieldProps) => (
  <>
    <ol className={styles.rules}>
      {field.values.map((rule, index) => (
        <li key={index} className={styles.rule}>
          <Text variant="body-md/normal" color="text-muted">
            {index + 1}.
          </Text>

          <Text className={styles.text} variant="body-md/normal">
            <Markdown preset="guildVerificationFormRule" content={rule} />
          </Text>
        </li>
      ))}
    </ol>

    <Checkbox
      label={intl.string(t.MEMBER_VERIFICATION_READ_RULES)}
      checked={field.response ?? false}
      onChange={(response) => onChange({ ...field, response })}
    />
  </>
);
