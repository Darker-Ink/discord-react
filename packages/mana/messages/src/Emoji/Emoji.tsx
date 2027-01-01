import { memo, useMemo, useState, type HTMLAttributes, type Ref } from 'react';
import clsx from 'clsx';
import { useMediaContext } from '../media/MediaContext';
import { useWindowFocused } from '@discord-mana/components';
import { createResolver, useMessageResolvers } from '../MessageComponents/resolvers';
import { EmojiSpriteImage, getEmojiSpriteStyle, useSpriteTile } from './EmojiSprite';
import './Emoji.css';

// The client's emoji sizes (CSS pixels it requests from the CDN).
export const EMOJI_SIZES = { reaction: 40, default: 44, jumbo: 96 } as const;

export type EmojiSize = keyof typeof EMOJI_SIZES;

export interface EmojiProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** An explicit image URL; otherwise it is built from `emojiId` or looked up for `emojiName`. */
  src?: string;
  alt?: string;
  emojiId?: string | null;
  /** The custom emoji's name, or the unicode emoji itself. */
  emojiName?: string | null;
  /** The unicode emoji itself when `emojiName` is its shortcode; shown when there's no image. */
  surrogate?: string;
  animated?: boolean;
  size?: EmojiSize;
  /** Plays animated custom emojis without hovering. */
  shouldAnimate?: boolean;
  isInteracting?: boolean;
  autoplay?: boolean;
  /** `false` draws the image as a background (a `div` with `role="img"`), which can't be selected or dragged. */
  canSelect?: boolean;
  ref?: Ref<HTMLImageElement & HTMLSpanElement & HTMLDivElement>;
}

/** A custom or unicode emoji image (`img.emoji`), or the emoji's text when there's no image for it. */
export const Emoji = memo(
  ({
    src,
    alt,
    className,
    emojiId,
    emojiName,
    surrogate,
    animated,
    size = 'default',
    isInteracting = false,
    shouldAnimate,
    autoplay,
    canSelect = true,
    onMouseEnter,
    onMouseLeave,
    style,
    ref,
    ...rest
  }: EmojiProps) => {
    const resolvers = useMessageResolvers();
    const resolver = createResolver(resolvers, null);
    const { animateEmoji, isWindowFocused } = useMediaContext();
    const windowFocused = useWindowFocused();
    const focused = isWindowFocused ?? windowFocused;
    const [hovered, setHovered] = useState(false);
    const canAnimate = autoplay ?? animateEmoji;
    const url = useMemo(() => {
      if (src != null) return src;
      if (emojiId != null) {
        const animate = shouldAnimate === true && canAnimate;
        return resolver.emojiURL({
          id: emojiId,
          name: emojiName,
          animated: focused && animated === true && (animate || hovered || isInteracting),
          size: EMOJI_SIZES[size],
        });
      }
      if (emojiName != null) return resolver.emojiURL({ name: emojiName, size: EMOJI_SIZES[size] });
      return null;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [src, emojiId, emojiName, animated, shouldAnimate, canAnimate, focused, hovered, isInteracting, size]);
    const { getEmojiSprite } = resolvers;
    const sprite = useMemo(() => {
      if ((url != null && url !== '') || emojiId != null) return null;
      const name = surrogate ?? emojiName;
      return name != null && name !== '' ? (getEmojiSprite?.({ name }) ?? null) : null;
    }, [url, emojiId, surrogate, emojiName, getEmojiSprite]);
    const tileRef = useSpriteTile(canSelect ? null : sprite, ref);
    const data = emojiId != null && emojiId !== '' ? { 'data-id': emojiId } : { 'data-name': emojiName ?? undefined };
    const props = {
      ...rest,
      className: clsx('emoji', className, { jumboable: size === 'jumbo' }),
      onMouseEnter: (event: React.MouseEvent<HTMLElement>) => {
        if (animated) setHovered(true);
        onMouseEnter?.(event);
      },
      onMouseLeave: (event: React.MouseEvent<HTMLElement>) => {
        if (animated) setHovered(false);
        onMouseLeave?.(event);
      },
      'data-type': 'emoji',
      ...data,
    };
    if (!canSelect && (sprite != null || (url != null && url !== '')))
      return (
        <div
          {...props}
          ref={tileRef}
          role="img"
          aria-label={alt ?? emojiName ?? undefined}
          style={{
            ...(sprite != null
              ? getEmojiSpriteStyle(sprite)
              : {
                  backgroundImage: `url(${url})`,
                  backgroundSize: 'contain',
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'center center',
                }),
            ...style,
          }}
        />
      );
    if (sprite != null)
      return (
        <EmojiSpriteImage
          {...props}
          ref={ref}
          sprite={sprite}
          alt={alt ?? emojiName ?? undefined}
          draggable={false}
          style={style}
        />
      );
    if (url == null || url === '')
      return (
        // The client drops `className` here, but it always has an image; without one, keep the caller's
        // layout classes (a status bubble keeps the text on the emoji's line, for one).
        <span {...props} ref={ref} style={style} className={clsx(props.className, 'emoji-text')}>
          {surrogate ?? emojiName}
        </span>
      );
    return <img {...props} ref={ref} style={style} src={url} alt={alt ?? emojiName ?? undefined} draggable={false} />;
  },
);

Emoji.displayName = 'Emoji';
