import { ForumSortOrder, ForumTagMatch } from '@core/constants';
import { compareSnowflakes, isPinnedPost } from '@core/lib';
import type { Channel, ForumFilter } from '@core/types';

/** Whether a post has the tags that the user picked. */
export const matchesTags = ({ applied_tags: tags = [] }: Channel, { tagIds, tagMatch }: ForumFilter) => {
  if (tagIds.length === 0) {
    return true;
  }

  return tagMatch === ForumTagMatch.All
    ? tagIds.every((id) => tags.includes(id))
    : tagIds.some((id) => tags.includes(id));
};

/** Newest first, after the pinned one. */
export const sortPosts = (
  posts: Channel[],
  sortOrder: ForumSortOrder,
  getLatestId: (post: Channel) => string,
): Channel[] => {
  return posts
    .map((post) => ({
      post,
      isPinned: isPinnedPost(post),
      key: sortOrder === ForumSortOrder.CreationDate ? post.id : getLatestId(post),
    }))
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || compareSnowflakes(b.key, a.key))
    .map(({ post }) => post);
};
