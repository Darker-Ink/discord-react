import { useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { AccessibilityPreferencesContext, IconButton } from '@discord-mana/components';
import { ChevronSmallLeftIcon, ChevronSmallRightIcon } from '@discord-mana/icons';
import { useAutocompleteI18n } from '../../i18n/autocompleteI18n';
import styles from './CommandFinds.module.css';

/** How much of what's visible a button scrolls by. */
const SCROLL_PART = 0.8;

/** A row of pictures that scrolls to the side, also with a normal mouse wheel. */
export const PictureFinds = ({ children }: { children: ReactNode }) => {
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const text = useAutocompleteI18n();
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const [hasStart, setHasStart] = useState(false);
  const [hasEnd, setHasEnd] = useState(false);

  const measure = useCallback(() => {
    const element = ref.current;
    if (element == null) return;
    setHasStart(element.scrollLeft > 1);
    setHasEnd(element.scrollLeft < element.scrollWidth - element.clientWidth - 1);
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (element == null) return;
    // The pictures don't have their size before they load.
    const observer = new ResizeObserver(measure);
    for (const node of [element, ...element.children]) observer.observe(node);
    return () => observer.disconnect();
  }, [measure, children]);

  useEffect(() => {
    const element = ref.current;
    if (element == null) return;
    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || element.scrollWidth <= element.clientWidth) return;
      event.preventDefault();
      element.scrollLeft += event.deltaY;
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, []);

  const scroll = (direction: 1 | -1) =>
    ref.current?.scrollBy({
      left: direction * ref.current.clientWidth * SCROLL_PART,
      behavior: reducedMotion.enabled ? 'auto' : 'smooth',
    });

  const renderButton = (isStart: boolean) => {
    const isShown = isStart ? hasStart : hasEnd;
    return (
      <div className={clsx(styles.button, isStart ? styles.start : styles.end, !isShown && styles.hidden)}>
        <IconButton
          icon={isStart ? ChevronSmallLeftIcon : ChevronSmallRightIcon}
          size="sm"
          variant="overlay-secondary"
          aria-label={isStart ? text.SCROLL_LEFT : text.SCROLL_RIGHT}
          aria-controls={id}
          aria-hidden={!isShown}
          disabled={!isShown}
          tabIndex={-1}
          onClick={() => scroll(isStart ? -1 : 1)}
        />
      </div>
    );
  };

  return (
    <div className={styles.scroller}>
      {renderButton(true)}
      <div id={id} ref={ref} className={styles.pictures} onScroll={measure}>
        {children}
      </div>
      {renderButton(false)}
    </div>
  );
};

PictureFinds.displayName = 'PictureFinds';
