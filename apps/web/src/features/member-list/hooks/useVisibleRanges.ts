import type { ListScrollerHandle } from 'discord-mana';
import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { getRanges } from '@/features/member-list/lib/getRanges';
import type { MemberSection } from '@/features/member-list/lib/sections';
import { client } from '@/shared/lib/client';

const UPDATE_DELAY = 50;

/** Loads the rows around what's visible. Call what it returns when the list scrolls or changes. */
export const useVisibleRanges = (
  guildId: string,
  channelId: string,
  listRef: RefObject<ListScrollerHandle | null>,
  sections: MemberSection[],
) => {
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sentRef = useRef('');
  const sectionsRef = useRef(sections);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  const update = useCallback(() => {
    const rows = (listRef.current?.getItems() ?? []).flatMap((item) => {
      const firstRow = sectionsRef.current[item.section]?.firstRow ?? 0;

      return item.type === 'row' ? [firstRow + item.row] : [];
    });

    const ranges = getRanges(rows[0] ?? 0, rows.at(-1) ?? 0);
    const key = `${channelId}:${ranges.join()}`;

    if (key !== sentRef.current) {
      sentRef.current = key;
      client.subscriptions.showMembers(guildId, channelId, ranges);
    }
  }, [guildId, channelId, listRef]);

  useEffect(() => {
    update();

    return () => {
      clearTimeout(timerRef.current);
      sentRef.current = '';
      client.subscriptions.hideMembers(guildId);
    };
  }, [update, guildId]);

  return useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(update, UPDATE_DELAY);
  }, [update]);
};
