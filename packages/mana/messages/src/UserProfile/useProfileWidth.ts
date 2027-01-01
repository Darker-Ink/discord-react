import { useLayoutEffect, useRef, useState } from 'react';
import type { UserProfileSpecs } from './theme';

const SMALL_WIDTH = 380;
const SMALLEST_WIDTH = 350;

interface CompactProfile {
  width: 'compact-sm' | 'compact-xs';
  specs: Partial<Pick<UserProfileSpecs, 'avatarSize' | 'avatarOffsetX'>>;
}

const SMALL: CompactProfile = { width: 'compact-sm', specs: { avatarOffsetX: 16 } };
const SMALLEST: CompactProfile = { width: 'compact-xs', specs: { avatarSize: 96, avatarOffsetX: 16 } };

/** A narrow profile has less space at its sides, and a very narrow one a smaller avatar. Null while it's wide. */
export const useProfileWidth = () => {
  const ref = useRef<HTMLElement>(null);
  const [compact, setCompact] = useState<CompactProfile | null>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (element == null) return;
    const update = (width: number) => {
      setCompact(width <= SMALLEST_WIDTH ? SMALLEST : width <= SMALL_WIDTH ? SMALL : null);
    };
    update(element.clientWidth);
    const observer = new ResizeObserver(([entry]) => entry != null && update(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, compact };
};
