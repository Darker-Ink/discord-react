import { intl, t } from '@discord/i18n';
import { ButtonColors, Field, InlineNotice, Stack, Text } from 'discord-mana';
import { CopyField } from '@/shared/components/CopyField';
import styles from './DomainProof.module.css';

export type ProofMethod = 'dns' | 'https';

interface DomainProofProps {
  domain: string;
  proof: string;
  method: ProofMethod;
}

const ProofField = ({ label, value }: { label: string; value: string }) => (
  <Field label={label}>
    <CopyField buttonColor={ButtonColors.PRIMARY} copiedText={intl.string(t.COPY)} value={value} />
  </Field>
);

/** What to put on the domain, to show that it's yours. */
export const DomainProof = ({ domain, proof, method }: DomainProofProps) => {
  if (method === 'https') {
    return (
      <Stack gap={16}>
        <Text variant="body-md/normal">{intl.string(t.DOMAIN_VERIFICATION_INSTRUCTIONS_HTTP)}</Text>

        <Stack gap={12}>
          <ProofField
            label={intl.string(t.DOMAIN_VERIFICATION_RECORD_NAME)}
            value={`https://${domain}/.well-known/discord`}
          />

          <ProofField label={intl.string(t.DOMAIN_VERIFICATION_RECORD_CONTENT)} value={proof} />
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack gap={16}>
      <ol className={styles.steps}>
        <li>
          <Text variant="body-md/normal">{intl.string(t.DOMAIN_VERIFICATION_INSTRUCTIONS_DNS_1)}</Text>
        </li>

        <li>
          <Text variant="body-md/normal">{intl.string(t.DOMAIN_VERIFICATION_INSTRUCTIONS_DNS_2)}</Text>

          <div className={styles.record}>
            <ProofField label={intl.string(t.DOMAIN_VERIFICATION_RECORD_NAME)} value={`_discord.${domain}`} />
            <ProofField label={intl.string(t.DOMAIN_VERIFICATION_RECORD_TYPE)} value="TXT" />
            <ProofField label={intl.string(t.DOMAIN_VERIFICATION_RECORD_CONTENT)} value={proof} />
          </div>
        </li>
      </ol>

      <InlineNotice type="info" role="none" message={intl.string(t.DOMAIN_VERIFICATION_DNS_WARNING)} />
    </Stack>
  );
};
