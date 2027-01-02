import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ArrowLargeLeftIcon, ArrowLargeRightIcon, Clickable, Heading, openMediaViewer } from 'discord-mana';
import { useEffect, useState } from 'react';
import confusedBot from '@/features/discovery/assets/confused-bot.svg';
import { useIsWindowFocused } from '@/shared/hooks/useIsWindowFocused';
import styles from './AppPictures.module.css';

const MAX_ITEMS = 12;
const NEXT_AFTER = 8000;
const VIDEO = 2;
const VIDEO_ID = /(?:youtu\.be\/|v\/|embed\/|watch\?v=)([^#&?]+)/;

interface Item {
  type: number;
  url: string;
  proxy_url?: string | null;
}

interface AppPicturesProps {
  name: string;
  items: Item[];
}

const getSource = ({ url, proxy_url: proxyURL }: Item) => proxyURL || url;

/** What the app looks like. It goes on by itself until the user does something with it. */
export const AppPictures = ({ name, items: allItems }: AppPicturesProps) => {
  const [index, setIndex] = useState(0);
  const [isHovered, setHovered] = useState(false);
  const [isUsed, setUsed] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const isFocused = useIsWindowFocused();
  const items = allItems.filter(({ type, url }) => type !== VIDEO || VIDEO_ID.test(url)).slice(0, MAX_ITEMS);
  const count = items.length;
  const isPlaying = count > 1 && isFocused && !isHovered && !isUsed;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }

    const timer = setTimeout(() => setIndex((index + 1) % count), NEXT_AFTER);

    return () => clearTimeout(timer);
  }, [isPlaying, index, count]);

  if (count === 0) {
    return null;
  }

  const show = (next: number) => {
    setUsed(true);
    setIndex((next + count) % count);
  };

  const view = (item: Item) => {
    const pictures = items.filter(({ type }) => type !== VIDEO).map(getSource);

    setUsed(true);

    openMediaViewer({
      items: pictures.map((url) => ({ type: 'IMAGE', url: `${url.split('?')[0]}?size=2048`, original: url })),
      startingIndex: pictures.indexOf(getSource(item)),
      shouldHideMediaOptions: true,
    });
  };

  const renderItem = (item: Item, position: number) => {
    const source = getSource(item);

    if (item.type === VIDEO) {
      const id = VIDEO_ID.exec(item.url)![1];

      // Only the one that shows, or it would go on playing.
      return (
        position === index && (
          <iframe
            className={styles.video}
            title={name}
            src={`https://www.youtube.com/embed/${id}?rel=0&iv_load_policy=3&modestbranding=1`}
            allow="autoplay; encrypted-media"
            sandbox="allow-scripts allow-same-origin allow-popups allow-presentation"
            allowFullScreen
            onFocus={() => setUsed(true)}
          />
        )
      );
    }

    if (failed.includes(source)) {
      return (
        <>
          <img className={styles.problem} src={confusedBot} alt="" aria-hidden />
          <Heading variant="heading-xl/semibold">{intl.string(t.ERRORS_IMAGE_NOT_FOUND)}</Heading>
        </>
      );
    }

    return (
      <Clickable className={styles.open} tabIndex={position === index ? 0 : -1} onClick={() => view(item)}>
        <img
          className={styles.picture}
          src={source}
          alt={intl.formatToPlainString(t.APP_DIRECTORY_PROFILE_IMAGE_CAROUSEL_ALT, {
            index: position + 1,
            totalImages: count,
            name,
          })}
          onError={() => setFailed((known) => [...known, source])}
        />
      </Clickable>
    );
  };

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className={styles.window}>
        <div className={styles.row} style={{ translate: `${-100 * index}%` }}>
          {items.map((item, position) => (
            <div key={position} className={styles.item} aria-hidden={position !== index}>
              {renderItem(item, position)}
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <div className={styles.pages}>
          <Clickable className={styles.arrow} aria-label={intl.string(t.BACK)} onClick={() => show(index - 1)}>
            <ArrowLargeLeftIcon size="xs" color="currentColor" />
          </Clickable>

          <div className={styles.dots}>
            {items.map((item, position) => (
              <Clickable
                key={position}
                className={clsx(styles.dot, position === index && styles.current)}
                aria-label={`${position + 1}`}
                onClick={() => show(position)}
              />
            ))}
          </div>

          <Clickable className={styles.arrow} aria-label={intl.string(t.NEXT)} onClick={() => show(index + 1)}>
            <ArrowLargeRightIcon size="xs" color="currentColor" />
          </Clickable>
        </div>
      )}
    </div>
  );
};
