import type { IconProps } from 'discord-mana';
import type { ComponentType, ReactNode } from 'react';
import type { UnsavedChanges } from '@/shared/components/UnsavedChanges';

/**
 * How much room a page gets: `column` is a narrow one with space around it, `compact` the same without the space,
 * `full` the whole width. They scroll by themselves. A `custom` page does that on its own, to keep some of it in place.
 */
export type LayerPageLayout = 'column' | 'compact' | 'full' | 'custom';

export interface LayerPage {
  key: string;
  label: string;
  icon?: ComponentType<IconProps<'color'>>;
  isDestructive?: boolean;

  /** Next to the label. */
  badge?: ReactNode;

  /** Missing for an item that only does something. */
  Component?: ComponentType;

  layout?: LayerPageLayout;
  unsavedChanges?: UnsavedChanges;

  onClick?: () => void;
}

export interface LayerPageGroup {
  key: string;
  label?: ReactNode;
  pages: LayerPage[];
}
