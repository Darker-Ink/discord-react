import type { Receipt } from '@discord/core';
import { useEffect, useRef, useState } from 'react';
import { client } from '@/shared/lib/client';

const FIRST_LIMIT = 30;
const MORE_LIMIT = 10;

interface ReceiptsState {
  receipts: Receipt[];
  cursor: string | null;
  isLoaded: boolean;
  hasFailed: boolean;
}

/** What the user paid for. It's gone when the page closes. */
export const useReceipts = () => {
  const isLoadingMore = useRef(false);

  const [state, setState] = useState<ReceiptsState>({
    receipts: [],
    cursor: null,
    isLoaded: false,
    hasFailed: false,
  });

  useEffect(() => {
    let isGone = false;

    client.billing
      .getHistory({ limit: FIRST_LIMIT })
      .then((page) => !isGone && setState({ ...page, isLoaded: true, hasFailed: false }))
      .catch(() => !isGone && setState((current) => ({ ...current, isLoaded: true, hasFailed: true })));

    return () => {
      isGone = true;
    };
  }, []);

  const loadMore = async () => {
    const { cursor } = state;

    if (!cursor || isLoadingMore.current) {
      return;
    }

    isLoadingMore.current = true;

    try {
      const page = await client.billing.getHistory({ before: cursor, limit: MORE_LIMIT });

      setState((current) => ({
        ...current,
        receipts: [...current.receipts, ...page.receipts],
        cursor: page.cursor,
      }));
    } catch {
      // Like on Discord, the next click tries again.
    } finally {
      isLoadingMore.current = false;
    }
  };

  return { ...state, loadMore };
};
