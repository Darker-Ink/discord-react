import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Spinner, TextButton } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { Collapse } from '@/features/server-settings/components/Collapse';
import { LevelRow, type LevelColor } from './LevelRow';
import styles from './LevelSelect.module.css';

const LOADING_TIME = 1000;

export interface Level<Value extends number> {
  value: Value;
  name: string;
  desc: string;
  color?: LevelColor;
  isDisabled?: boolean;
}

interface LevelSelectProps<Value extends number> {
  /** In place of a level, when the server has none of them. */
  title: string;

  levels: Level<Value>[];
  value: Value;
  onChange: (value: Value) => void;
}

const RadioMark = ({ isSelected }: { isSelected: boolean }) => (
  <svg
    className={clsx(styles.radio, isSelected && styles.selected)}
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
    />

    {isSelected && <circle cx={12} cy={12} r={5} />}
  </svg>
);

/** The level that's picked. A click shows all of them under it. */
export const LevelSelect = <Value extends number>({ title, levels, value, onChange }: LevelSelectProps<Value>) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef(0);

  // It stays on what was picked, whatever becomes of it.
  const [picked, setPicked] = useState(value);
  const [saved, setSaved] = useState(value);

  if (saved !== value) {
    setSaved(value);
    setPicked(value);
  }

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const level = levels.find((other) => other.value === picked);

  const pick = (next: Value) => {
    if (next === picked) {
      return;
    }

    setIsLoading(true);
    setPicked(next);
    onChange(next);
    timerRef.current = window.setTimeout(() => setIsLoading(false), LOADING_TIME);
  };

  return (
    <div className={styles.select}>
      <LevelRow
        title={level?.name ?? title}
        description={level?.desc ?? ''}
        color={level?.color}
        trailing={
          isLoading ? (
            <Spinner type="pulsingEllipsis" />
          ) : (
            <TextButton text={intl.string(t.CHANGE)} textVariant="body-sm/medium" />
          )
        }
        onClick={() => setIsExpanded(!isExpanded)}
      />

      <Collapse isExpanded={isExpanded}>
        <div className={styles.levels}>
          {levels.map((option) => (
            <LevelRow
              key={option.value}
              title={option.name}
              description={option.desc}
              color={option.color}
              isSelected={option.value === picked}
              isDisabled={option.isDisabled}
              trailing={<RadioMark isSelected={option.value === picked} />}
              onClick={() => pick(option.value)}
            />
          ))}
        </div>
      </Collapse>
    </div>
  );
};
