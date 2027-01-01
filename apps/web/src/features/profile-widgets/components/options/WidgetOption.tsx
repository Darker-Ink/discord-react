import { getProfileWidgetKey, isApplicationWidget, isGamesWidget, type ProfileWidget } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import {
  CirclePlusIcon,
  Clickable,
  ExperimentalGameControllerLinkIcon,
  GameDetailsCardPlaceholder,
  GameGridPlaceholder,
  Text,
} from 'discord-mana';
import { useLinkedApplicationIds } from '@/features/profile-widgets/hooks/useLinkedApplicationIds';
import { addWidget } from '@/features/profile-widgets/lib/editWidgets';
import { GAME_WIDGETS } from '@/features/profile-widgets/lib/gameWidgets';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { getImageURL } from '@/shared/lib/cdn';
import { ApplicationWidgetPreview } from './ApplicationWidgetPreview';
import styles from './WidgetOption.module.css';

interface WidgetOptionProps {
  widget: ProfileWidget;
  isSmall?: boolean;

  onAdded?: () => void;
}

const GamesPreview = ({ gameIds }: { gameIds: string[] }) => {
  const classNames = { className: styles.placeholder, gridClassName: styles.placeholderGrid };

  return gameIds.length === 1 ? (
    <GameDetailsCardPlaceholder gameId={gameIds[0]} {...classNames} />
  ) : (
    <GameGridPlaceholder gameIds={gameIds} {...classNames} />
  );
};

/** A widget that isn't on the user's profile yet. Pressing it adds it. */
export const WidgetOption = ({ widget, isSmall = false, onAdded }: WidgetOptionProps) => {
  const applicationId = isApplicationWidget(widget) ? widget.data.application_id : null;

  const application = useClientStore('widgetConfigs', ({ applications }) => {
    return applicationId ? applications[applicationId] : undefined;
  });

  const isLinked = useLinkedApplicationIds().includes(applicationId ?? '');
  const info = isGamesWidget(widget) ? GAME_WIDGETS[widget.data.type] : null;
  const applicationName = application?.name ?? '';

  const label = info
    ? intl.string(info.addLabel)
    : intl.formatToPlainString(t.WIDGETS_ADD_APPLICATION_WIDGET_ARIA_LABEL, { applicationName });

  const add = () => {
    addWidget(widget);
    onAdded?.();
  };

  return (
    <div className={styles.option} data-widget={getProfileWidgetKey(widget)}>
      <Clickable className={clsx(styles.add, isSmall && styles.small)} aria-label={label} onClick={add}>
        {info && <GamesPreview gameIds={info.sampleGameIds} />}
        {applicationId && <ApplicationWidgetPreview applicationId={applicationId} isSmall={isSmall} />}

        <div className={styles.overlay}>
          <CirclePlusIcon size="md" color="currentColor" />

          <div className={styles.title}>
            {application?.icon && (
              <img
                className={styles.icon}
                src={getImageURL(`app-icons/${application.id}`, application.icon, { size: 32 })}
                alt=""
              />
            )}

            <Text variant="body-md/medium" color="text-strong">
              {info ? intl.string(info.title) : applicationName}
            </Text>
          </div>
        </div>
      </Clickable>

      {applicationId && !isSmall && (
        <div className={styles.footer}>
          <ExperimentalGameControllerLinkIcon size="xs" />

          <Text variant="body-sm/medium" color="text-subtle">
            {isLinked
              ? intl.formatToPlainString(t.APPLICATION_WIDGETS_PLACEHOLDER_FOOTER_LINKED, { applicationName })
              : intl.string(t.APPLICATION_WIDGETS_PLACEHOLDER_FOOTER_UNLINKED)}
          </Text>
        </div>
      )}
    </div>
  );
};
