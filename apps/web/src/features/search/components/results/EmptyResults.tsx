import type { SearchPlace } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { isThemeLight, useThemeContext } from 'discord-mana';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import bananaDark from '@/features/search/assets/no-results-banana-dark.svg';
import bananaLight from '@/features/search/assets/no-results-banana-light.svg';
import emptyDark from '@/features/search/assets/no-results-dark.svg';
import emptyLight from '@/features/search/assets/no-results-light.svg';
import failedDark from '@/features/search/assets/search-failed-dark.svg';
import failedLight from '@/features/search/assets/search-failed-light.svg';
import { IndexingPicture } from './IndexingPicture';
import styles from './EmptyResults.module.css';

interface EmptyResultsProps {
  picture: ReactNode;
  text: PlainMessage;

  /** How wide the text gets, in pixels. */
  textWidth: number;

  /** There's no space between them. */
  isClose?: boolean;
}

const EmptyResults = ({ picture, text, textWidth, isClose = false }: EmptyResultsProps) => (
  <div className={styles.empty}>
    <div className={styles.content}>
      {picture}

      <div className={clsx(!isClose && styles.text)} style={{ width: textWidth }}>
        {intl.string(text)}
      </div>
    </div>
  </div>
);

interface PictureProps {
  light: string;
  dark: string;
}

const Picture = ({ light, dark }: PictureProps) => {
  const { theme } = useThemeContext();

  return <img className={styles.picture} src={isThemeLight(theme) ? light : dark} alt="" />;
};

export const SearchFailed = () => (
  <EmptyResults picture={<Picture light={failedLight} dark={failedDark} />} text={t.SEARCH_ERROR} textWidth={300} />
);

export const NothingFound = ({ hasBanana = false }: { hasBanana?: boolean }) =>
  hasBanana ? (
    <EmptyResults
      picture={<Picture light={bananaLight} dark={bananaDark} />}
      text={t.SEARCH_NO_RESULTS_ALT}
      textWidth={200}
    />
  ) : (
    <EmptyResults
      picture={<Picture light={emptyLight} dark={emptyDark} />}
      text={t.SEARCH_NO_RESULTS}
      textWidth={280}
    />
  );

const INDEXING_TEXTS: Record<SearchPlace['type'], PlainMessage> = {
  guild: t.SEARCH_GUILD_STILL_INDEXING,
  channel: t.SEARCH_DM_STILL_INDEXING,
  directMessages: t.SEARCH_MESSAGES_STILL_INDEXING,
};

/** Discord goes through old messages before the first search. The results come by themselves after that. */
export const StillIndexing = ({ place }: { place: SearchPlace }) => (
  <EmptyResults picture={<IndexingPicture />} text={INDEXING_TEXTS[place.type]} textWidth={300} isClose />
);
