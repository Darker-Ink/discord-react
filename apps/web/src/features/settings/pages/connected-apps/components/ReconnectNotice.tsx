import { HelpArticle, type ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { connectService } from '@/features/account';
import playstationPicture from '@/features/settings/pages/connected-apps/assets/playstation-audio.svg';
import xboxPicture from '@/features/settings/pages/connected-apps/assets/xbox-audio.webp';
import { helpArticle } from '@/shared/lib/helpArticle';
import styles from './ReconnectNotice.module.css';

interface NoticeContent {
  picture: string;
  title: string;
  body: ReactNode;
}

const getContent = (type: string): NoticeContent | null => {
  if (type === 'xbox') {
    return {
      picture: xboxPicture,
      title: intl.string(t.XBOX_TWO_WAY_UPSELL_TITLE),
      body: intl.format(t.XBOX_TWO_WAY_UPSELL_BODY, { help_article: helpArticle(HelpArticle.XboxConnection) }),
    };
  }

  if (type === 'playstation') {
    return {
      picture: playstationPicture,
      title: intl.string(t.PS_TWO_WAY_UPSELL_TITLE),
      body: intl.format(t.PS_TWO_WAY_UPSELL_BODY, { help_article: helpArticle(HelpArticle.PlayStationConnection) }),
    };
  }

  return null;
};

interface ReconnectNoticeProps {
  account: ConnectedAccount;
}

/** Consoles that were connected before they could be used for voice have to be connected again for it. */
export const ReconnectNotice = ({ account: { type, two_way_link: isLinkedBothWays } }: ReconnectNoticeProps) => {
  const content = isLinkedBothWays ? null : getContent(type);

  if (!content) {
    return null;
  }

  return (
    <div className={styles.notice}>
      <img className={styles.picture} src={content.picture} alt="" />

      <div className={styles.texts}>
        <Text variant="body-md/semibold">{content.title}</Text>
        <Text variant="body-xs/normal">{content.body}</Text>
      </div>

      <Button text={intl.string(t.RECONNECT)} onClick={() => void connectService(type)} />
    </div>
  );
};
