import { isBlocked, isBlockedOrIgnored, type Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, isThemeLight, useThemeContext } from 'discord-mana';
import pictureDark from '@/features/search/assets/hidden-results-dark.svg';
import pictureLight from '@/features/search/assets/hidden-results-light.svg';
import { updateSearchEntry, useSearchEntry } from '@/features/search/lib/searchStore';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './HiddenResults.module.css';

interface HiddenCounts {
  blocked: number;
  ignored: number;
}

const getText = ({ blocked, ignored }: HiddenCounts, isShown: boolean) => {
  const count = blocked + ignored;

  if (blocked > 0 && ignored > 0) {
    return intl.formatToPlainString(
      isShown ? t.SEARCH_HIDE_BLOCKED_AND_IGNORED_MESSAGES : t.SEARCH_NUM_RESULTS_BLOCKED_AND_IGNORED_NOT_SHOWN,
      { count },
    );
  }

  if (blocked > 0) {
    return intl.formatToPlainString(isShown ? t.SEARCH_HIDE_BLOCKED_MESSAGES : t.SEARCH_NUM_RESULTS_BLOCKED_NOT_SHOWN, {
      count,
    });
  }

  return intl.formatToPlainString(isShown ? t.SEARCH_HIDE_IGNORED_MESSAGES : t.SEARCH_NUM_RESULTS_IGNORED_NOT_SHOWN, {
    count,
  });
};

/** How many results are from people the user doesn't want to see. A click shows them. */
export const HiddenResults = ({ searchKey, messages }: { searchKey: string; messages: Message[] }) => {
  const { showsHidden = false } = useSearchEntry(searchKey);
  const { theme } = useThemeContext();
  const relationships = useClientStore('relationships', (state) => state);

  const hidden = messages.filter(({ author }) => isBlockedOrIgnored(relationships, author.id));
  const blocked = hidden.filter(({ author }) => isBlocked(relationships, author.id)).length;

  if (hidden.length === 0) {
    return null;
  }

  return (
    <Clickable className={styles.hidden} onClick={() => updateSearchEntry(searchKey, { showsHidden: !showsHidden })}>
      <img className={styles.picture} src={isThemeLight(theme) ? pictureLight : pictureDark} alt="" />
      {getText({ blocked, ignored: hidden.length - blocked }, showsHidden)}
    </Clickable>
  );
};
