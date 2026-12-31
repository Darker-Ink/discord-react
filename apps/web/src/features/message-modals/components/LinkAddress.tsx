import { ScrollerThin, Text } from 'discord-mana';
import { splitLink } from '@/features/message-modals/lib/links';
import styles from './LinkAddress.module.css';

/** A link with the part that matters in bold: the domain, or the protocol when it opens an app. */
export const LinkAddress = ({ url }: { url: string }) => {
  const { origin, hostname, rest, isApp } = splitLink(url);

  return (
    <ScrollerThin className={styles.address}>
      <Text
        tag="span"
        variant={isApp ? 'body-md/semibold' : 'body-md/normal'}
        color={isApp ? 'text-default' : 'text-muted'}
      >
        {origin}
      </Text>

      <Text tag="span" variant="body-md/semibold">
        {hostname}
      </Text>

      <Text tag="span" variant="body-md/normal" color="text-muted">
        {rest}
      </Text>
    </ScrollerThin>
  );
};
