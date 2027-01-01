import { MAX_PROFILE_WIDGETS } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Heading, PlusSmallIcon, Text } from 'discord-mana';
import { addWidgetModal } from '@/features/profile-widgets/lib/widgetModals';
import styles from './BoardHeader.module.css';

export const BoardHeader = ({ isFull }: { isFull: boolean }) => (
  <div className={styles.header}>
    <Heading variant="body-md/medium" color="text-default" className={styles.title}>
      {intl.string(t.WIDGETS_YOUR_WIDGETS)}
    </Heading>

    <Button
      variant="secondary"
      size="sm"
      icon={PlusSmallIcon}
      text={intl.string(t.WIDGETS_ADD_WIDGET_BUTTON)}
      disabled={isFull}
      onClick={() => void addWidgetModal.open()}
    />

    {isFull && (
      <Text variant="body-xs/normal" color="text-subtle" role="status" className={styles.hint}>
        {intl.formatToPlainString(t.WIDGETS_MAX_WIDGETS_REACHED, { maxWidgets: MAX_PROFILE_WIDGETS })}
      </Text>
    )}
  </div>
);
