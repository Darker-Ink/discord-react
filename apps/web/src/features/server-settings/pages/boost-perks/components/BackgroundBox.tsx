import { intl, t, type PlainMessage } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Anchor,
  Clickable,
  FocusRing,
  ImagePlusIcon,
  isThemeLight,
  PencilIcon,
  tokens,
  useThemeContext,
} from 'discord-mana';
import styles from './BackgroundBox.module.css';

const { PRIMARY_400, PRIMARY_500 } = tokens.unsafe_rawColors;

interface BackgroundBoxProps {
  url: string | null;

  /** What a click does to get another picture. Without it, this only shows the picture. */
  onPick?: () => void;

  onRemove: () => void;

  /** What it says while the mouse is over it. */
  hint?: PlainMessage;
}

/** A wide picture of the server that can be changed. */
export const BackgroundBox = ({ url, onPick, onRemove, hint = t.CHANGE_SPLASH }: BackgroundBoxProps) => {
  const { theme } = useThemeContext();
  const Icon = url ? PencilIcon : ImagePlusIcon;
  const style = { backgroundImage: url ? `url("${url}")` : undefined };

  const icon = (
    <div className={styles.icon}>
      <Icon size="custom" width={18} height={18} color={isThemeLight(theme) ? PRIMARY_500 : PRIMARY_400} />
    </div>
  );

  if (!onPick) {
    return (
      <div className={styles.disabled}>
        <div className={clsx(styles.box, styles.disabledBox)} style={style}>
          {icon}
        </div>
      </div>
    );
  }

  const label = intl.string(hint);

  return (
    <div>
      <FocusRing within>
        <div className={clsx(styles.box, styles.enabledBox)} style={style}>
          <Clickable className={styles.button} aria-label={label} onClick={onPick} />

          <span className={styles.hint} aria-hidden>
            {label}
          </span>

          {icon}
        </div>
      </FocusRing>

      {url && (
        <Anchor className={styles.remove} onClick={onRemove}>
          {intl.string(t.REMOVE)}
        </Anchor>
      )}
    </div>
  );
};
