import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { BookCheckIcon, IconButton, Tooltip } from 'discord-mana';
import { toggleGuidelines } from '@/features/forums/lib/postForm';

export const GuidelinesButton = ({ forum }: { forum: Channel }) => {
  const label = intl.string(t.FORUM_POST_GUIDELINES_TITLE);

  return (
    forum.topic && (
      <Tooltip text={label}>
        <IconButton
          icon={BookCheckIcon}
          size="sm"
          variant="secondary"
          aria-label={label}
          onClick={(event) => {
            event.stopPropagation();
            toggleGuidelines(forum.id);
          }}
        />
      </Tooltip>
    )
  );
};
