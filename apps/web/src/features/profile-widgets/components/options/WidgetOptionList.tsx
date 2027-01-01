import { getProfileWidgetKey, type ProfileWidget } from '@discord/core';
import clsx from 'clsx';
import { GameDataProvider } from '@/features/profile-widgets/components/games/GameDataProvider';
import { GAME_WIDGETS } from '@/features/profile-widgets/lib/gameWidgets';
import { WidgetOption } from './WidgetOption';
import styles from './WidgetOptionList.module.css';

const SAMPLE_GAME_IDS = Object.values(GAME_WIDGETS).flatMap(({ sampleGameIds }) => sampleGameIds);

interface WidgetOptionListProps {
  widgets: ProfileWidget[];
  label: string;

  /** `grid` has two small ones in a row, and puts a lonely last one in the middle. */
  layout?: 'list' | 'pairs' | 'grid';

  onAdded?: () => void;
}

/** Widgets to choose from. */
export const WidgetOptionList = ({ widgets, label, layout = 'list', onAdded }: WidgetOptionListProps) => (
  <GameDataProvider gameIds={SAMPLE_GAME_IDS}>
    <ul aria-label={label} className={clsx(styles.options, styles[layout])}>
      {widgets.map((widget) => (
        <li key={getProfileWidgetKey(widget)}>
          <WidgetOption widget={widget} isSmall={layout !== 'list'} onAdded={onAdded} />
        </li>
      ))}
    </ul>
  </GameDataProvider>
);
