import { useCallback, type ComponentProps, type CSSProperties, type Ref } from 'react';
import type { EmojiSprite } from '../MessageComponents/resolvers';
import { loadSpriteTile } from './spriteTiles';

const IMAGE = '--emoji-tile-image';
const SIZE = '--emoji-tile-size';
const POSITION = '--emoji-tile-position';

/**
 * Background styles that draw a sprite sheet tile over the whole element, at any size. With `useSpriteTile` on the
 * element, the sheet is replaced by an image of the tile in exactly the element's size.
 */
export const getEmojiSpriteStyle = ({ url, column, row, columns, rows }: EmojiSprite): CSSProperties => {
  const x = columns > 1 ? (column / (columns - 1)) * 100 : 0;
  const y = rows > 1 ? (row / (rows - 1)) * 100 : 0;

  return {
    backgroundImage: `var(${IMAGE}, url("${url}"))`,
    backgroundSize: `var(${SIZE}, ${columns * 100}% ${rows * 100}%)`,
    backgroundPosition: `var(${POSITION}, ${x}% ${y}%)`,
    backgroundRepeat: 'no-repeat',
  };
};

type Draw = (size: number) => void;

const drawn = new WeakMap<Element, Draw>();
let observer: ResizeObserver | null = null;

const getObserver = () => {
  observer ??= new ResizeObserver((entries) => {
    for (const { target, contentRect, devicePixelContentBoxSize } of entries) {
      const size = devicePixelContentBoxSize?.[0].inlineSize ?? Math.round(contentRect.width * devicePixelRatio);

      if (size > 0) drawn.get(target)?.(size);
    }
  });

  return observer;
};

const setRef = <T extends HTMLElement>(ref: Ref<T> | undefined, element: T | null) => {
  if (typeof ref === 'function') return ref(element);
  if (ref != null) ref.current = element;
};

const observe = (element: HTMLElement, draw: Draw) => {
  drawn.set(element, draw);

  try {
    getObserver().observe(element, { box: 'device-pixel-content-box' });
  } catch {
    // Safari doesn't have that box.
    getObserver().observe(element);
  }
};

const stopObserving = (element: HTMLElement) => {
  drawn.delete(element);
  observer?.unobserve(element);
};

/** A ref for the element that has the styles of `getEmojiSpriteStyle`. `outerRef` gets the element too. */
export const useSpriteTile = <T extends HTMLElement>(sprite: EmojiSprite | null | undefined, outerRef?: Ref<T>) => {
  return useCallback(
    (element: T | null) => {
      const cleanUp = setRef(outerRef, element);
      const releaseRef = () => (cleanUp != null ? cleanUp() : void setRef(outerRef, null));

      if (element == null) return;
      if (sprite == null) return releaseRef;

      let current = 0;

      observe(element, (size) => {
        current = size;

        loadSpriteTile(sprite, size).then(
          (url) => {
            if (current !== size) return;

            element.style.setProperty(IMAGE, `url("${url}")`);
            element.style.setProperty(SIZE, '100% 100%');
            element.style.setProperty(POSITION, '0 0');
          },

          // The sheet itself still shows.
          () => {},
        );
      });

      return () => {
        current = 0;
        stopObserving(element);
        for (const property of [IMAGE, SIZE, POSITION]) element.style.removeProperty(property);
        releaseRef();
      };
    },
    [sprite, outerRef],
  );
};

// The tile is the background of an image that shows nothing itself, so the emoji keeps the client's `img.emoji` markup
// (its alt text is what copying the message gives).
const EMPTY_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export interface EmojiSpriteImageProps extends Omit<ComponentProps<'img'>, 'src'> {
  sprite: EmojiSprite;
}

/** An `img` that shows a sprite sheet tile. */
export const EmojiSpriteImage = ({ sprite, style, ref, ...props }: EmojiSpriteImageProps) => (
  <img
    {...props}
    ref={useSpriteTile(sprite, ref)}
    src={EMPTY_IMAGE}
    style={{ ...getEmojiSpriteStyle(sprite), ...style }}
  />
);

EmojiSpriteImage.displayName = 'EmojiSpriteImage';
