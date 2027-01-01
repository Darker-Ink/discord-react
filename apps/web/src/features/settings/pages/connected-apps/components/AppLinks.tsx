import { intl, t } from '@discord/i18n';
import { Anchor, LinkExternalSmallIcon, Text, tokens } from 'discord-mana';
import { messageModals } from '@/features/message-modals';
import styles from './AppLinks.module.css';

interface AppLinkProps {
  url: string;
  text: string;
}

const AppLink = ({ url, text }: AppLinkProps) => (
  <Anchor className={styles.link} onClick={() => void messageModals.leaveDiscord.open({ url })}>
    <Text variant="body-sm/normal" color="text-link">
      {text}
    </Text>

    <LinkExternalSmallIcon size="sm" className={styles.icon} color={tokens.colors.TEXT_LINK} />
  </Anchor>
);

interface AppLinksProps {
  terms?: string | null;
  privacy?: string | null;
}

export const AppLinks = ({ terms, privacy }: AppLinksProps) => {
  if (!terms && !privacy) {
    return null;
  }

  return (
    <div className={styles.links}>
      {terms && <AppLink url={terms} text={intl.string(t.AUTHORIZED_APPS_TERMS_OF_SERVICE)} />}
      {terms && privacy && <div className={styles.divider} />}
      {privacy && <AppLink url={privacy} text={intl.string(t.AUTHORIZED_APPS_PRIVACY_POLICY)} />}
    </div>
  );
};
