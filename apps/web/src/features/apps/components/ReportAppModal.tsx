import type { Application } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChevronSmallRightIcon, Clickable, Modal, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { openReport } from '@/features/users';
import type { Person } from '@/shared/lib/names';
import styles from './ReportAppModal.module.css';

interface ReportAppModalProps extends ModalRenderProps {
  /** The app's bot. */
  user: Person;

  application: Application;

  /** Where its profile was opened. */
  guildId?: string;
}

interface ReportChoiceProps {
  title: string;
  description: string;
  onClick: () => void;
}

const ReportChoice = ({ title, description, onClick }: ReportChoiceProps) => (
  <Clickable className={styles.choice} onClick={onClick}>
    <div className={styles.texts}>
      <Text variant="body-md/semibold" color="text-strong">
        {title}
      </Text>

      <Text variant="body-md/medium" color="text-subtle">
        {description}
      </Text>
    </div>

    <ChevronSmallRightIcon className={styles.arrow} />
  </Clickable>
);

/** What an app looks like and what it does are reported in different ways. */
export const ReportAppModal = ({ user, application, guildId, ...modalProps }: ReportAppModalProps) => {
  const options = { onSubmit: modalProps.onClose };

  return (
    <Modal {...modalProps} title={intl.string(t.APPLICATION_REPORT_TITLE)}>
      <Stack>
        <ReportChoice
          title={intl.string(t.APPLICATION_REPORT_PROFILE_TITLE)}
          description={intl.string(t.APPLICATION_REPORT_PROFILE_DESCRIPTION)}
          onClick={() => void openReport({ name: 'user', user, guildId }, options)}
        />

        <ReportChoice
          title={intl.string(t.APPLICATION_REPORT_BEHAVIOR_TITLE)}
          description={intl.string(t.APPLICATION_REPORT_BEHAVIOR_DESCRIPTION)}
          onClick={() => {
            void openReport({ name: 'application', application, guildId, entrypoint: 'user_profile' }, options);
          }}
        />
      </Stack>
    </Modal>
  );
};
