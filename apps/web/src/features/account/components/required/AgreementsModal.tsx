import { DiscordURL } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Divider, ExpressiveModal, LinkExternalSmallIcon, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { Fragment, useState } from 'react';
import { TERMS_ARTWORK } from '@/shared/lib/artwork';
import { client } from '@/shared/lib/client';
import styles from './AgreementsModal.module.css';

const LINKS = [
  { text: t.TERMS_OF_SERVICE, url: DiscordURL.Terms },
  { text: t.PAID_SERVICES_TERMS, url: DiscordURL.PaidTerms },
  { text: t.PRIVACY_POLICY, url: DiscordURL.Privacy },
  { text: t.COMMUNITY_GUIDELINES, url: DiscordURL.Guidelines },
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
          {intl.format(t.NEW_TERMS_DESCRIPTION, { url: DiscordURL.TermsSummary })}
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
