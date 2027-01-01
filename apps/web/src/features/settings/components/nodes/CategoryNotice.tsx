import { InlineNotice } from 'discord-mana';
import { useState } from 'react';
import type { NoticeContent } from '@/features/settings/lib/nodes/types';

interface CategoryNoticeProps {
  notice: NoticeContent;
}

/** A notice whose button loads until what it does is done. */
export const CategoryNotice = ({ notice: { action, ...notice } }: CategoryNoticeProps) => {
  const [isLoading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);

    try {
      await action?.onClick();
    } finally {
      setLoading(false);
    }
  };

  return (
    <InlineNotice {...notice} action={action && { text: action.text, onClick: () => void run(), loading: isLoading }} />
  );
};
