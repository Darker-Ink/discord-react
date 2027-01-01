import { intl, t } from '@discord/i18n';
import { Button, ButtonGroup, Text } from 'discord-mana';
import { useCallback } from 'react';
import { getGifLabel } from '@/features/gifs/lib/getGifLabel';
import type { ShownGif } from '@/features/gifs/lib/gifs';
import { FavoriteGifButton } from './FavoriteGifButton';
import styles from './GifResults.module.css';
import { PickerGif } from './PickerGif';
import { Masonry } from './Masonry';

export const MAX_COLUMNS = 8;

/** Other searches are asked for when this much is left to scroll, in pixels. */
const NEAR_END = 1180;

export interface GifSelectOptions {
  shiftKey: boolean;
}

interface GifResultsProps {
  gifs: ShownGif[];

  /** Other searches, under the GIFs. */
  suggestions?: string[];

  onSelect: (gif: ShownGif, options: GifSelectOptions) => void;
  onSuggestionSelect?: (query: string) => void;
  onNearEnd?: () => void;
}

export const GifResults = ({ gifs, suggestions = [], onSelect, onSuggestionSelect, onNearEnd }: GifResultsProps) => {
  const getHeight = useCallback(
    (index: number, width: number) => (width * gifs[index].height) / gifs[index].width,
    [gifs],
  );

  return (
    <Masonry
      count={gifs.length}
      maxColumns={MAX_COLUMNS}
      getHeight={getHeight}
      onSelect={(index, options) => onSelect(gifs[index], options)}
      onScroll={(left) => left <= NEAR_END && onNearEnd?.()}
      renderItem={(index, style, isFocused) => {
        const gif = gifs[index];

        return (
          <PickerGif
            key={gif.url}
            src={gif.src}
            isVideo={gif.isVideo}
            label={getGifLabel(gif.src, index)}
            style={style}
            isFocused={isFocused}
            onClick={(event) => onSelect(gif, event)}
          >
            <div className={styles.favorite}>
              <FavoriteGifButton gif={gif} />
            </div>
          </PickerGif>
        );
      }}
      footer={
        suggestions.length > 0 && (
          <div className={styles.end}>
            <Text variant="body-md/medium" color="text-feedback-warning" className={styles.endText}>
              {intl.string(t.GIF_PICKER_RELATED_SEARCH)}
            </Text>

            <ButtonGroup size="sm">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="secondary"
                  text={suggestion}
                  onClick={() => onSuggestionSelect?.(suggestion)}
                />
              ))}
            </ButtonGroup>
          </div>
        )
      }
    />
  );
};
