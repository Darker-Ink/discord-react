import { MAX_PROFILE_WIDGETS } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { BaseModal, Clickable, ModalHeader, ScrollerThin, Text, type ModalRenderProps } from 'discord-mana';
import { useId, useState, type ReactNode } from 'react';
import { useWidgetOptions } from '@/features/profile-widgets/hooks/useWidgetOptions';
import { VerticalTabs } from '@/shared/components/VerticalTabs';
import styles from './AddWidgetModal.module.css';
import { GameStatsOptions } from './GameStatsOptions';
import { WidgetOptionList } from './WidgetOptionList';

const NAMES = {
  interests: t.WIDGETS_INTERESTS,
  gameStats: t.WIDGETS_GAME_STATS,
  apps: t.APPS,
};

type Category = keyof typeof NAMES;

const Message = ({ children }: { children: ReactNode }) => (
  <div className={styles.message}>
    <Text variant="body-md/medium" color="text-subtle">
      {children}
    </Text>
  </div>
);

/** All the widgets that the user can add to their profile. */
export const AddWidgetModal = ({ onClose, transitionState }: ModalRenderProps) => {
  const panelId = useId();
  const { isFull, ...options } = useWidgetOptions();
  const [selected, setSelected] = useState<Category | null>(null);

  const categories: Category[] =
    options.apps.length > 0 ? ['interests', 'gameStats', 'apps'] : ['interests', 'gameStats'];

  const first = categories.find((category) => options[category].length > 0);
  const current = selected && categories.includes(selected) ? selected : (first ?? 'interests');
  const close = () => void onClose();

  const renderPanel = () => {
    if (isFull) {
      return (
        <Message>
          {intl.formatToPlainString(t.WIDGETS_MAX_WIDGETS_REACHED, { maxWidgets: MAX_PROFILE_WIDGETS })}
        </Message>
      );
    }

    if (!first) {
      return <Message>{intl.string(t.WIDGETS_MODAL_ALL_WIDGETS_ADDED)}</Message>;
    }

    if (options[current].length === 0) {
      return (
        <Message>
          {intl.formatToPlainString(t.WIDGETS_CATEGORY_ALL_ADDED, { tabName: intl.string(NAMES[current]) })}
        </Message>
      );
    }

    return (
      <div className={styles.options}>
        {current === 'gameStats' ? (
          <GameStatsOptions widgets={options.gameStats} onAdded={close} />
        ) : (
          <WidgetOptionList
            widgets={options[current]}
            label={intl.string(t.WIDGETS_ADD_WIDGET_OPTIONS_A11Y_LABEL)}
            onAdded={close}
          />
        )}
      </div>
    );
  };

  return (
    <BaseModal transitionState={transitionState} onClose={close} size="lg">
      <ModalHeader title={intl.string(t.WIDGETS_ADD_WIDGET_MODAL_HEADING)} />

      <div className={styles.body}>
        <div className={styles.categories}>
          <VerticalTabs label={intl.string(t.WIDGETS_CATEGORIES_A11Y_LABEL)}>
            {categories.map((category) => (
              <Clickable
                key={category}
                id={`${panelId}-${category}`}
                role="tab"
                className={clsx(styles.category, category === current && styles.selected)}
                aria-selected={category === current}
                aria-controls={panelId}
                tabIndex={category === current ? 0 : -1}
                onClick={() => setSelected(category)}
              >
                <Text variant="body-md/medium" color="none">
                  {intl.string(NAMES[category])}
                </Text>
              </Clickable>
            ))}
          </VerticalTabs>
        </div>

        <div id={panelId} role="tabpanel" aria-labelledby={`${panelId}-${current}`} className={styles.panel}>
          <ScrollerThin fade className={styles.scroller}>
            {renderPanel()}
          </ScrollerThin>
        </div>
      </div>
    </BaseModal>
  );
};
