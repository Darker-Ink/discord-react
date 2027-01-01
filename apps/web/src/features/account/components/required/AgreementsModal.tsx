import { intl, t } from '@discord/i18n';
import { Divider, ExpressiveModal, LinkExternalSmallIcon, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { Fragment, useState } from 'react';
import { TERMS_ARTWORK } from '@/shared/lib/artwork';
import { client } from '@/shared/lib/client';
import { GUIDELINES_URL, PAID_TERMS_URL, PRIVACY_URL, TERMS_SUMMARY_URL, TERMS_URL } from '@/shared/lib/policies';
import styles from './AgreementsModal.module.css';

const LINKS = [
  { text: t.TERMS_OF_SERVICE, url: TERMS_URL },
  { text: t.PAID_SERVICES_TERMS, url: PAID_TERMS_URL },
  { text: t.PRIVACY_POLICY, url: PRIVACY_URL },
  { text: t.COMMUNITY_GUIDELINES, url: GUIDELINES_URL },
];

/** When Discord has new terms. It's closed by Discord's answer, and can't be closed before that. */
export const AgreementsModal = (props: ModalRenderProps) => {
  const [isPending, setIsPending] = useState(false);

  const agree = async () => {
    setIsPending(true);

    try {
      await client.account.acceptAgreements();
    } finally {
      setIsPending(false);
    }
  };

  return (
    <ExpressiveModal
      {...props}
      dismissable={false}
      gradientColor="blue"
      graphic={TERMS_ARTWORK}
      title={intl.string(t.NEW_TERMS_TITLE)}
      subtitle={intl.string(t.TERMS_OF_SERVICE_AGREEMENT_DESCRIPTION)}
      actions={[{ text: intl.string(t.AGREE), variant: 'primary', loading: isPending, onClick: () => void agree() }]}
    >
      <Stack gap={20}>
        <Text className={styles.description} variant="body-md/normal">
          {intl.format(t.NEW_TERMS_DESCRIPTION, { url: TERMS_SUMMARY_URL })}
        </Text>

        <ul className={styles.links}>
          {LINKS.map(({ text, url }, index) => (
            <Fragment key={url}>
              {index > 0 && <Divider />}

              <li className={styles.link}>
                {intl.format(text, { url })} <LinkExternalSmallIcon size="sm" color="currentColor" />
              </li>
            </Fragment>
          ))}
        </ul>
      </Stack>
    </ExpressiveModal>
  );
};
