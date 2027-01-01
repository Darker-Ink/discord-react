import { ChannelFlags, type Channel } from '@discord-react/core';
import type { PostForm } from './postForm';

/** Some forums only take posts with a tag. It's only said once the rest is there. */
export const needsTag = (
  { flags = 0 }: Channel,
  { name, tagIds }: Pick<PostForm, 'name' | 'tagIds'>,
  hasMessage: boolean,
) => Boolean(flags & ChannelFlags.RequireTag) && tagIds.length === 0 && name.length > 0 && hasMessage;
