import { intl, t } from '@discord/i18n';
import { BookmarkIcon, ClockIcon } from 'discord-mana';
import { BOOKMARKS_ARTWORK, REMINDERS_ARTWORK } from '@/shared/lib/artwork';
import { DemoMenu } from './DemoMenu';
import { DemoMessages } from './DemoMessages';
import { IntroPage } from './IntroPage';
import styles from './NothingSaved.module.css';

const TEXTS = {
  bookmarks: {
    artwork: BOOKMARKS_ARTWORK,
    title: t.FOR_LATER_INTRO_BOOKMARKS_TITLE,
    body: t.FOR_LATER_INTRO_BOOKMARKS_BODY_WEB,
    item: t.FOR_LATER_SAVE,
  },

  reminders: {
    artwork: REMINDERS_ARTWORK,
    title: t.FOR_LATER_INTRO_REMINDERS_TITLE,
    body: t.FOR_LATER_INTRO_REMINDERS_BODY_WEB,
    item: t.MESSAGE_REMINDERS_CREATE,
  },
};

export const NothingSaved = ({ type }: { type: keyof typeof TEXTS }) => {
  const { artwork, title, body, item } = TEXTS[type];

  return (
    <IntroPage artwork={artwork} title={intl.string(title)} body={intl.format(body, { itemName: intl.string(item) })}>
      <DemoMessages>
        <DemoMenu
          className={styles.menu}
          items={[
            { icon: BookmarkIcon, label: intl.string(t.FOR_LATER_SAVE), isHighlighted: type === 'bookmarks' },
            { icon: ClockIcon, label: intl.string(t.MESSAGE_REMINDERS_CREATE), isHighlighted: type === 'reminders' },
          ]}
        />
      </DemoMessages>
    </IntroPage>
  );
};
