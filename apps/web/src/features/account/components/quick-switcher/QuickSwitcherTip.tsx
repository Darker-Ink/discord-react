import type { ReactNode } from 'react';
import clsx from 'clsx';
import { intl, t, type PlainMessage } from '@discord-react/intl';
import { Tooltip } from 'discord-mana';
import { ProTip } from '@/shared/components/ProTip';
import { QUICK_SWITCHER_ARTICLE } from '@/features/account/lib/helpArticles';
import styles from './QuickSwitcherTip.module.css';

const renderPrefix = (symbol: string, name: PlainMessage) => {
  const Prefix = (_content: ReactNode, key: string) => (
    <Tooltip key={key} text={intl.string(name)}>
      <span className={styles.symbol}>{symbol}</span>
    </Tooltip>
  );

  return Prefix;
};

interface QuickSwitcherTipProps {
  hasBorder: boolean;
}

export const QuickSwitcherTip = ({ hasBorder }: QuickSwitcherTipProps) => (
  <ProTip inline className={clsx(styles.tip, { [styles.border]: hasBorder })}>
    {intl.format(t.QUICKSWITCHER_PROTIP_WITH_GAME_PROFILES, {
      userSymbolHook: renderPrefix('@', t.QUICKSWITCHER_PROTIP_USERNAMES),
      textChannelSymbolHook: renderPrefix('#', t.QUICKSWITCHER_PROTIP_TEXT_CHANNELS),
      voiceChannelSymbolHook: renderPrefix('!', t.QUICKSWITCHER_PROTIP_VOICE_CHANNELS),
      guildSymbolHook: renderPrefix('*', t.QUICKSWITCHER_PROTIP_GUILDS),

      // There's no search for game profiles.
      gameProfileSymbolHook: () => null,
      helpdeskArticle: QUICK_SWITCHER_ARTICLE,
    })}
  </ProTip>
);
