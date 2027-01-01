import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Anchor, Clickable, FocusRing, ImagePlusIcon, PencilIcon, tokens } from 'discord-mana';
import styles from './BackgroundBox.module.css';

interface BackgroundBoxProps {
  url: string | null;

  /** What a click does to get another picture. Without it, this only shows the picture. */
  onPick?: () => void;

  onRemove: () => void;
}

/** A wide picture of the server that can be changed. */
export const BackgroundBox = ({ url, onPick, onRemove }: BackgroundBoxProps) => {
  const Icon = url ? PencilIcon : ImagePlusIcon;
  const style = { backgroundImage: url ? `url("${url}")` : undefined };

  const icon = (
    <div className={styles.icon}>
      <Icon size="custom" width={18} height={18} color={tokens.unsafe_rawColors.PRIMARY_500} />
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

  const hint = intl.string(t.CHANGE_SPLASH);

  return (
    <div>
      <FocusRing within>
        <div className={clsx(styles.box, styles.enabledBox)} style={style}>
          <Clickable className={styles.button} aria-label={hint} onClick={onPick} />

          <span className={styles.hint} aria-hidden>
            {hint}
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
