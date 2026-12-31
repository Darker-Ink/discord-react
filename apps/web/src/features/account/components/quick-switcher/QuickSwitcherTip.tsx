import clsx from 'clsx';
import { Tooltip } from 'discord-mana';
import { ProTip } from '@/shared/components/ProTip';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { QUICK_SWITCHER_ARTICLE } from '@/features/account/lib/helpArticles';
import styles from './QuickSwitcherTip.module.css';

const PREFIXES = [
  { symbol: '@', name: 'Usernames' },
  { symbol: '#', name: 'Text Channels' },
  { symbol: '!', name: 'Voice Channels' },
  { symbol: '*', name: 'Servers' },
];

const Prefix = ({ symbol, name }: (typeof PREFIXES)[number]) => (
  <Tooltip text={name}>
    <span className={styles.symbol}>{symbol}</span>
  </Tooltip>
);

const prefixes = PREFIXES.map((prefix) => <Prefix key={prefix.symbol} {...prefix} />);

interface QuickSwitcherTipProps {
  hasBorder: boolean;
}

export const QuickSwitcherTip = ({ hasBorder }: QuickSwitcherTipProps) => (
  <ProTip inline className={clsx(styles.tip, { [styles.border]: hasBorder })}>
    Start searches with {prefixes} to narrow results.{' '}
    <ExternalLink href={QUICK_SWITCHER_ARTICLE}>Learn more</ExternalLink>
  </ProTip>
);
