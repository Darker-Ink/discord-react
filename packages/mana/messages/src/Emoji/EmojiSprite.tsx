import { useCallback, type ComponentProps, type CSSProperties, type Ref } from 'react';
import type { EmojiSprite } from '../MessageComponents/resolvers';
import { loadSpriteTile } from './spriteTiles';

const IMAGE = '--emoji-tile-image';

/**
 * Background styles for an element that has `useSpriteTile`: an image of the tile in exactly the element's size. Until
 * it's here nothing shows, because drawing the sheet itself would keep all of it decoded, once for each size.
 */
export const spriteTileStyle: CSSProperties = {
  backgroundImage: `var(${IMAGE}, none)`,
  backgroundSize: '100% 100%',
  backgroundRepeat: 'no-repeat',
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

/** A ref for the element that has `spriteTileStyle`. `outerRef` gets the element too. */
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
          },

          () => {},
        );
      });

      return () => {
        current = 0;
        stopObserving(element);
        element.style.removeProperty(IMAGE);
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
  <img {...props} ref={useSpriteTile(sprite, ref)} src={EMPTY_IMAGE} style={{ ...spriteTileStyle, ...style }} />
);

EmojiSpriteImage.displayName = 'EmojiSpriteImage';
