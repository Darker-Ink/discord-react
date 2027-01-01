import { moveItem } from '@discord/core';
import { useSortable } from '@/shared/components/Sortable';
import { sortTags } from '@/features/channel-settings/pages/overview/lib/overviewValues';
import { useOverview } from './useOverview';

/** The tags of the forum, in the order they're dragged to. */
export const useTagOrder = () => {
  const { channel, values, change } = useOverview();
  const tags = sortTags(channel.available_tags ?? [], values.tagIds);

  const sortable = useSortable({
    count: tags.length,

    onMove: (from, to) => {
      change({
        tagIds: moveItem(
          tags.map(({ id }) => id),
          from,
          to,
        ),
      });
    },
  });

  return { tags, sortable };
};
