import clsx from 'clsx';
import { ScrollerThin, Text } from 'discord-mana';
import { splitLink } from '@/features/message-modals/lib/links';
import styles from './LinkAddress.module.css';

interface LinkAddressProps {
  url: string;

  /** Discord's newer modals have rounder corners. */
  isRound?: boolean;
}

/** A link with the part that matters in bold: the domain, or the protocol when it opens an app. */
export const LinkAddress = ({ url, isRound = false }: LinkAddressProps) => {
  const { protocol, origin, hostname, rest, isApp } = splitLink(url);

  return (
    <ScrollerThin className={clsx(styles.address, isRound && styles.round)}>
      <Text
        tag="span"
        variant={isApp ? 'body-md/semibold' : 'body-md/normal'}
        color={isApp ? 'text-default' : 'text-muted'}
      >
        {/* In two parts like Discord's, or the letters after it are a fraction of a pixel off. */}
        {protocol}
        {origin.slice(protocol.length)}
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
