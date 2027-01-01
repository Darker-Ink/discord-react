import { SECOND } from '@core/constants';
import { wait } from '@core/lib';

const MAX_TRIES = 4;

/** In seconds, when Discord doesn't say. */
const DEFAULT_WAIT = 2;

interface IndexingAnswer {
  /** In seconds. Comes in place of the results while Discord still gets them ready to be searched. */
  retry_after?: number;
}

interface IndexedSearch<Answer> {
  search: () => Promise<Answer & IndexingAnswer>;
  hasResults: (answer: Answer) => boolean;

  /** Searching for the first time in a while can take long enough to tell the user. */
  onIndexing?: () => void;

  signal?: AbortSignal;
}

/** Searches again until Discord is done indexing. */
export const searchIndexed = async <Answer extends object>({
  search,
  hasResults,
  onIndexing,
  signal,
}: IndexedSearch<Answer>): Promise<Answer> => {
  for (let tries = 1; tries <= MAX_TRIES; tries++) {
    const answer = await search();

    if (hasResults(answer)) {
      return answer;
    }

    onIndexing?.();
    await wait((answer.retry_after || DEFAULT_WAIT) * SECOND, signal);
    signal?.throwIfAborted();
  }

  throw new Error('This is not indexed yet');
};
