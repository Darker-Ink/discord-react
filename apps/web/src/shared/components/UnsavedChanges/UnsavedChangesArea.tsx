import { use, useEffect, type ComponentType } from 'react';
import { SlideIn } from './SlideIn';
import { UnsavedChangesContext } from './unsavedChangesContext';

/** The bar that slides in at the bottom. While it's there, the page can't be left. */
export interface UnsavedChanges {
  useHasChanges: () => boolean;
  Bar: ComponentType;
}

interface UnsavedChangesAreaProps {
  unsavedChanges: UnsavedChanges;
  className?: string;
}

/** Shows the bar of a page while it has changes, inside of an `UnsavedChangesContext`. */
export const UnsavedChangesArea = ({ unsavedChanges: { useHasChanges, Bar }, className }: UnsavedChangesAreaProps) => {
  const isChanged = useHasChanges();
  const { setHasChanges } = use(UnsavedChangesContext);

  useEffect(() => {
    setHasChanges(isChanged);
  }, [isChanged, setHasChanges]);

  useEffect(() => () => setHasChanges(false), [setHasChanges]);

  return (
    <SlideIn isShown={isChanged} className={className}>
      <Bar />
    </SlideIn>
  );
};
