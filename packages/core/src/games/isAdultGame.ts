import type { Game } from '@core/types';

const ESRB_ADULTS_ONLY = 5;
const GOP_ADULT = 1;
const IGDB_EROTIC = 21;

/** Of what Discord found in it. The first is set by hand, the others are for explicit pictures and text. */
const ADULT_CONTENT = (1n << 0n) | (1n << 3n) | (1n << 4n);

/** Whether a game is only for adults. Discord doesn't let users put these on their profile. */
export const isAdultGame = ({ content_classification: classification }: Pick<Game, 'content_classification'>) => {
  if (!classification) {
    return false;
  }

  const { discord_classifications: content, developer_age_restricted: isRestricted, agency_ratings } = classification;
  const { esrb, gop, igdb } = agency_ratings ?? {};

  return (
    isRestricted === true ||
    (BigInt(content ?? 0) & ADULT_CONTENT) !== 0n ||
    esrb?.rating === ESRB_ADULTS_ONLY ||
    gop?.classification === GOP_ADULT ||
    (igdb?.themes?.includes(IGDB_EROTIC) ?? false)
  );
};
