import { Field, InlineNotice, Stack, Text } from 'discord-mana';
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
    <CopyField value={value} />
  </Field>
);

/** What to put on the domain, to show that it's yours. */
export const DomainProof = ({ domain, proof, method }: DomainProofProps) => {
  if (method === 'https') {
    return (
      <Stack gap={16}>
        <Text variant="body-md/normal">Create a new file on your website:</Text>

        <Stack gap={12}>
          <ProofField label="Name" value={`https://${domain}/.well-known/discord`} />
          <ProofField label="Content" value={proof} />
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack gap={16}>
      <ol className={styles.steps}>
        <li>
          <Text variant="body-md/normal">Sign in to your domain name provider</Text>
        </li>

        <li>
          <Text variant="body-md/normal">Create a new DNS record:</Text>

          <div className={styles.record}>
            <ProofField label="Name" value={`_discord.${domain}`} />
            <ProofField label="Type" value="TXT" />
            <ProofField label="Content" value={proof} />
          </div>
        </li>
      </ol>

      <InlineNotice type="info" role="none" message="It may take a few minutes for the DNS record to propagate." />
    </Stack>
  );
};
