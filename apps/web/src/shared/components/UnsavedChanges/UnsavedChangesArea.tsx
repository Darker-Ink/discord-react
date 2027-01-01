import { use, useEffect, type ComponentType } from 'react';
import { SlideIn } from './SlideIn';
import { UnsavedChangesContext } from './unsavedChangesContext';

/** The bar that slides in at the bottom. While it's there, the page can't be left. */
export interface UnsavedChanges {
  useHasChanges: () => boolean;
  Bar: ComponentType;

  /** As wide as what's on the page, and not wider. */
  isNarrow?: boolean;

  /** For a page that can be left with changes. Runs it in place of saying no, maybe after a question. */
  onLeave?: (leave: () => void) => void;
}

interface UnsavedChangesAreaProps {
  unsavedChanges: UnsavedChanges;
  className?: string;
}

/** Shows the bar of a page while it has changes, inside of an `UnsavedChangesContext`. */
export const UnsavedChangesArea = ({ unsavedChanges, className }: UnsavedChangesAreaProps) => {
  const { useHasChanges, Bar, onLeave } = unsavedChanges;
  const isChanged = useHasChanges();
  const { setHasChanges } = use(UnsavedChangesContext);

  useEffect(() => {
    setHasChanges(isChanged && !onLeave);
  }, [isChanged, onLeave, setHasChanges]);

  useEffect(() => () => setHasChanges(false), [setHasChanges]);

  return (
    <SlideIn isShown={isChanged} className={className}>
      <Bar />
    </SlideIn>
  );
};
