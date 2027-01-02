import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChevronSmallDownIcon, Clickable, GlobeEarthIcon } from 'discord-mana';
import { openPicker } from '@/features/servers/lib/openPicker';
import { DISCORD_NAME } from '@/shared/lib/project';
import { currentServer } from '@/shared/lib/server/currentServer';
import styles from './ServerButton.module.css';

/** Says which server the login is for, and changes it. */
export const ServerButton = ({ className }: { className?: string }) => (
  <Clickable className={clsx(styles.button, className)} aria-haspopup="dialog" onClick={openPicker}>
    <GlobeEarthIcon size="sm" color="currentColor" />

    <span className={styles.text}>
      {intl.format(t.SERVER_BUTTON, {
        name: currentServer?.name ?? DISCORD_NAME,
        nameHook: (name, key) => <strong key={key}>{name}</strong>,
      })}
    </span>

    <ChevronSmallDownIcon size="sm" color="currentColor" />
  </Clickable>
);
