import { Permissions, type Channel, type ForumTag } from '@discord-react/core';
import { usePermissions } from '@/shared/hooks/usePermissions';

const NO_TAGS: ForumTag[] = [];

/** The tags that the user can give a post. Some are only for moderators. */
export const useUsableTags = ({ id, available_tags: tags = NO_TAGS }: Channel) => {
  const isModerator = usePermissions(id).can(Permissions.ManageThreads);

  return isModerator ? tags : tags.filter(({ moderated }) => !moderated);
};
