import { MessagePlaceholder } from 'discord-mana';
import { memo, type Ref } from 'react';
import { PLACEHOLDER_GROUPS } from '@/features/messages/lib/placeholderGroups';

/** Where more messages are going to be. */
export const HistoryPlaceholder = memo(({ ref }: { ref: Ref<HTMLDivElement> }) => (
  <div ref={ref} aria-hidden>
    {PLACEHOLDER_GROUPS.map((group, index) => (
      <MessagePlaceholder key={index} {...group} />
    ))}
  </div>
));

HistoryPlaceholder.displayName = 'HistoryPlaceholder';
