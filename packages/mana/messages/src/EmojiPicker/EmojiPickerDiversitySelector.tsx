import { useCallback, useContext, useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import clsx from 'clsx';
import { animated } from '@react-spring/web';
import {
  AccessibilityPreferencesContext,
  Clickable,
  ListNavigatorContainer,
  ListNavigatorProvider,
  useListItem,
  useListNavigator,
  useSpring,
  useRenderWindow,
} from '@discord-mana/components';
import { getEmojiSpriteStyle, useSpriteTile } from '../Emoji/EmojiSprite';
import { SKIN_TONE_SURROGATES } from '../Emoji/unicodeEmoji';
import { useMessageResolvers } from '../MessageComponents/resolvers';
import { getUnicodeEmojiImage } from './emojiImage';
import { useEmojiPickerI18n, type EmojiPickerI18n } from './emojiPickerI18n';
import styles from './EmojiPickerDiversitySelector.module.css';

// The selector shows the clapping hands emoji in each skin tone.
const CLAPPING_HANDS = '👏';
const DIVERSITY_EMOJI_SIZE = 24;
const OPTIONS_ID = 'uid_diversity';

const skinToneName = (i18n: EmojiPickerI18n, surrogate: string) => {
  const index = (SKIN_TONE_SURROGATES as readonly string[]).indexOf(surrogate);
  return index >= 0 ? i18n.SKIN_TONES[index] : i18n.SKIN_TONE_NONE;
};

const useDiversityImage = (surrogate: string) => {
  const image = getUnicodeEmojiImage(useMessageResolvers(), CLAPPING_HANDS + surrogate, DIVERSITY_EMOJI_SIZE);
  const sprite = image?.type === 'sprite' ? image.sprite : null;
  const url = image?.type === 'url' ? { backgroundImage: `url("${image.url}")` } : undefined;

  return {
    ref: useSpriteTile(sprite),
    style: sprite != null ? getEmojiSpriteStyle(sprite) : url,
    text: image == null ? CLAPPING_HANDS + surrogate : null,
  };
};

const DiversityOption = ({
  fade,
  surrogate,
  onClick,
  delay,
  index,
}: {
  fade: boolean;
  surrogate: string;
  onClick: (surrogate: string) => void;
  delay: number;
  index: number;
}) => {
  const i18n = useEmojiPickerI18n();
  const listItemProps = useListItem(`item-${index}`);
  const { ref, style, text } = useDiversityImage(surrogate);
  const spring = useSpring({ opacity: 1, from: { opacity: fade ? 0 : 1 }, delay }, 'animate-always');
  return (
    <Clickable
      {...listItemProps}
      role="option"
      aria-selected={index === 0}
      onClick={() => onClick(surrogate)}
      className={styles.diversityEmojiItem}
    >
      <animated.div
        ref={ref}
        aria-label={skinToneName(i18n, surrogate)}
        className={styles.diversityEmojiItemImage}
        style={{ ...style, ...spring }}
      >
        {text}
      </animated.div>
    </Clickable>
  );
};

DiversityOption.displayName = 'DiversityOption';

const DiversityOptions = ({
  id,
  selectedSurrogate,
  onClick,
}: {
  id: string;
  selectedSurrogate: string;
  onClick: (surrogate: string) => void;
}) => {
  const { keyboardModeEnabled } = useContext(AccessibilityPreferencesContext);
  const navigator = useListNavigator({
    id: 'diversity',
    isEnabled: keyboardModeEnabled,
    scrollToStart: () => Promise.resolve(),
    scrollToEnd: () => Promise.resolve(),
  });
  const height = useSpring({
    height: (DIVERSITY_EMOJI_SIZE + 14) * (SKIN_TONE_SURROGATES.length + 1),
    from: { height: DIVERSITY_EMOJI_SIZE + 14 },
    config: { duration: 125 },
  });
  const navigatorRef = useRef(navigator);
  useEffect(() => {
    void navigatorRef.current.focusFirstVisibleItem();
  }, []);
  const surrogates = [selectedSurrogate, ...['', ...SKIN_TONE_SURROGATES].filter((tone) => tone !== selectedSurrogate)];
  return (
    <ListNavigatorProvider navigator={navigator}>
      <ListNavigatorContainer>
        {({ ref, ...props }) => (
          <animated.div
            {...props}
            id={id}
            ref={ref as RefObject<HTMLDivElement>}
            className={styles.diversitySelectorOptions}
            style={height}
            role="listbox"
          >
            {surrogates.map((surrogate, index) => (
              <DiversityOption
                key={index}
                index={index}
                fade={index !== 0}
                delay={20 * index}
                surrogate={surrogate}
                onClick={onClick}
              />
            ))}
          </animated.div>
        )}
      </ListNavigatorContainer>
    </ListNavigatorProvider>
  );
};

DiversityOptions.displayName = 'DiversityOptions';

export interface EmojiPickerDiversitySelectorProps {
  searchBarRef: RefObject<{ focus: () => void } | null>;
  /** The selected skin tone modifier (`🏻`…`🏿`), or `''` for none. */
  selectedSurrogate: string;
  onChange: (surrogate: string) => void;
  className?: string;
}

/** The skin tone button next to the picker's search bar; it opens the list of tones. */
export const EmojiPickerDiversitySelector = ({
  searchBarRef,
  selectedSurrogate,
  onChange,
  className,
}: EmojiPickerDiversitySelectorProps) => {
  const i18n = useEmojiPickerI18n();
  const { ref, style, text } = useDiversityImage(selectedSurrogate);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const view = useRenderWindow();
  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (containerRef.current != null && !containerRef.current.contains(event.target as Node)) close();
    };
    view.document.addEventListener('mousedown', handleMouseDown);
    return () => view.document.removeEventListener('mousedown', handleMouseDown);
  }, [close, view]);
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (event.key === 'Tab') setOpen(false);
  };
  return (
    <div ref={containerRef} className={clsx(styles.diversitySelector, className)}>
      <Clickable
        innerRef={buttonRef}
        className={styles.diversitySelectorButton}
        onClick={() => setOpen(true)}
        aria-label={i18n.SELECT_SKIN_TONE(skinToneName(i18n, selectedSurrogate))}
        aria-haspopup
        aria-expanded={open}
        aria-controls={OPTIONS_ID}
        tabIndex={open ? -1 : 0}
      >
        <div className={styles.diversityEmojiItemImage} ref={ref} style={style}>
          {text}
        </div>
      </Clickable>
      {open ? (
        <div onKeyDown={handleKeyDown}>
          <DiversityOptions
            id={OPTIONS_ID}
            selectedSurrogate={selectedSurrogate}
            onClick={(surrogate) => {
              onChange(surrogate);
              setOpen(false);
              searchBarRef.current?.focus();
            }}
          />
        </div>
      ) : null}
    </div>
  );
};

EmojiPickerDiversitySelector.displayName = 'EmojiPickerDiversitySelector';
