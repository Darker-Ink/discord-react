import { intl, t } from '@discord/i18n';
import { Button, Heading, Text } from 'discord-mana';
import { WidgetOptionList } from '@/features/profile-widgets/components/options/WidgetOptionList';
import { useLinkedApplicationIds } from '@/features/profile-widgets/hooks/useLinkedApplicationIds';
import { useWidgetOptions } from '@/features/profile-widgets/hooks/useWidgetOptions';
import { addWidgetModal } from '@/features/profile-widgets/lib/widgetModals';
import styles from './EmptyBoard.module.css';

const MAX_APPLICATIONS = 2;

/** What the user sees on their profile before they have a widget. */
export const EmptyBoard = ({ hasFailed }: { hasFailed: boolean }) => {
  const { interests, gameStats, apps } = useWidgetOptions();
  const linkedIds = useLinkedApplicationIds();

  const linked = [...gameStats, ...apps].filter(({ data }) => linkedIds.includes(data.application_id));
  const suggested = [...linked.slice(0, MAX_APPLICATIONS), ...interests];

  return (
    <div className={styles.empty}>
      <div className={styles.text}>
        <Heading variant="heading-sm/medium" color="text-strong">
          {intl.string(t.WIDGETS_EMPTY_STATE_TITLE)}
        </Heading>

        <Text variant="body-sm/normal" color="text-default">
          {intl.string(hasFailed ? t.WIDGETS_FETCH_ERROR_NOTICE : t.WIDGETS_EMPTY_STATE_DESCRIPTION)}
        </Text>
      </div>

      {!hasFailed && (
        <>
          <WidgetOptionList
            widgets={suggested}
            label={intl.string(t.WIDGETS_ADD_WIDGET_OPTIONS_A11Y_LABEL)}
            layout="grid"
          />

          <Button
            variant="secondary"
            size="sm"
            text={intl.string(t.WIDGETS_BROWSE_ALL)}
            onClick={() => void addWidgetModal.open()}
          />
        </>
      )}
    </div>
  );
};
