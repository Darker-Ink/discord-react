import type { Channel } from '@discord-react/core';
import { changePostForm } from './postForm';
import { hasSeenGuidelines } from './seenGuidelines';

export const openPostForm = (forum: Channel) => {
  changePostForm(forum.id, {
    isOpen: true,
    ...(forum.topic && !hasSeenGuidelines(forum.id) && { areGuidelinesOpen: true }),
  });
};
