import { intl, t } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  Clickable,
  Markdown,
  Text,
  markupStyles,
  tokens,
} from 'discord-mana';
import { useLayoutEffect, useRef, useState } from 'react';
import styles from './AppDescription.module.css';

interface AppDescriptionProps {
  description: string;
}

const MAX_LINES = 3;

/** Shows three lines until the user wants the rest. */
export const AppDescription = ({ description }: AppDescriptionProps) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [isLong, setIsLong] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Only while nothing is cut off yet.
  useLayoutEffect(() => {
    const element = textRef.current!;
    const lineHeight = parseInt(getComputedStyle(element).lineHeight, 10);

    setIsLong(element.scrollHeight > lineHeight * MAX_LINES);
  }, [description]);

  const Chevron = isExpanded ? ChevronSmallUpIcon : ChevronSmallDownIcon;

  return (
    <div className={styles.description}>
      <Text
        ref={textRef}
        className={markupStyles.markup}
        variant="body-sm/medium"
        lineClamp={isLong && !isExpanded ? MAX_LINES : undefined}
      >
        <Markdown content={description} preset="profileBio" />
      </Text>

      {isLong && (
        <Clickable className={styles.toggle} onClick={() => setIsExpanded(!isExpanded)}>
          <Text variant="body-sm/semibold" color="text-brand">
            {intl.string(isExpanded ? t.APP_LAUNCHER_SHOW_LESS : t.APP_LAUNCHER_SHOW_MORE)}
          </Text>

          <Chevron size="sm" color={tokens.colors.TEXT_BRAND} />
        </Clickable>
      )}
    </div>
  );
};
