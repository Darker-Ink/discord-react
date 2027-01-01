import type { ScreenSourceKind } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BrowserIcon, Clickable, Heading, ScreenIcon, Text, type MenuIconComponent } from 'discord-mana';
import styles from './SystemPickerStep.module.css';

interface SystemPickerStepProps {
  /** Null before the user chose. */
  selected: ScreenSourceKind | null;

  onSelect: (kind: ScreenSourceKind) => void;
}

/** Where only the system knows the windows, the user first says whether it's a window at all. */
export const SystemPickerStep = ({ selected, onSelect }: SystemPickerStepProps) => {
  const renderChoice = (kind: ScreenSourceKind, label: string, Icon: MenuIconComponent) => (
    <Clickable
      className={clsx(styles.choice, selected === kind && styles.selected)}
      role="radio"
      aria-checked={selected === kind}
      onClick={() => onSelect(kind)}
    >
      <Icon size="lg" color="currentColor" />

      <Text variant="body-sm/medium" color="none">
        {label}
      </Text>
    </Clickable>
  );

  return (
    <div className={styles.step}>
      <Heading variant="heading-lg/semibold" color="text-default">
        {intl.string(t.GO_LIVE_MODAL_SCREENSHARE_HEADER)}
      </Heading>

      <div className={styles.choices} role="radiogroup">
        {renderChoice('screen', intl.string(t.GO_LIVE_MODAL_SCREEN_CTA), ScreenIcon)}
        {renderChoice('window', intl.string(t.GO_LIVE_MODAL_WINDOW_CTA), BrowserIcon)}
      </div>
    </div>
  );
};
