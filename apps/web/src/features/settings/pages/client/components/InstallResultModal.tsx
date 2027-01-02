import { intl, t } from '@discord/i18n';
import { Heading, Modal, Text, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { describePluginError, turnOnPlugins, type InstallResult } from '@/features/plugins';
import styles from './InstallResultModal.module.css';

interface InstallResultModalProps extends ModalRenderProps {
  results: InstallResult[];
}

const GROUPS = [
  { outcome: 'installed', title: t.CLIENT_PLUGINS_RESULT_INSTALLED },
  { outcome: 'updated', title: t.CLIENT_PLUGINS_RESULT_UPDATED },
  { outcome: 'refused', title: t.CLIENT_PLUGINS_RESULT_REFUSED },
  { outcome: 'unchanged', title: t.CLIENT_PLUGINS_RESULT_UNCHANGED },
] as const;

const getTitle = (results: InstallResult[]) => {
  if (results.every(({ outcome }) => outcome === 'refused')) {
    return t.CLIENT_PLUGINS_RESULT_FAILED;
  }

  return results.some(({ outcome }) => outcome === 'installed' || outcome === 'updated')
    ? t.CLIENT_PLUGINS_RESULT_TITLE
    : t.CLIENT_PLUGINS_RESULT_SAME;
};

/** What happened to each plugin that was added. New ones can be turned on right here. */
export const InstallResultModal = ({ results, ...props }: InstallResultModalProps) => {
  const added = results.flatMap(({ outcome, file }) => (outcome === 'installed' && file ? file : []));

  const close: ModalAction = {
    variant: added.length > 0 ? 'secondary' : 'primary',
    text: intl.string(t.DONE),
    onClick: () => void props.onClose(),
  };

  const turnOn: ModalAction = {
    text: intl.formatToPlainString(t.CLIENT_PLUGINS_TURN_ON, { count: added.length }),

    onClick: () => {
      void turnOnPlugins(added);
      void props.onClose();
    },
  };

  return (
    <Modal {...props} title={intl.string(getTitle(results))} actions={added.length > 0 ? [close, turnOn] : [close]}>
      <div className={styles.groups}>
        {GROUPS.map(({ outcome, title }) => {
          const group = results
            .filter((result) => result.outcome === outcome)
            .toSorted((a, b) => a.name.localeCompare(b.name));

          return (
            group.length > 0 && (
              <section key={outcome} className={styles.group}>
                <Heading variant="heading-sm/semibold" color="text-strong">
                  {intl.formatToPlainString(title, { count: group.length })}
                </Heading>

                {outcome === 'refused' ? (
                  group.map(({ name, reason }, index) => (
                    <div key={index}>
                      <Text variant="body-sm/medium">{name}</Text>

                      <Text variant="body-sm/normal" color="text-feedback-critical">
                        {describePluginError(reason)}
                      </Text>
                    </div>
                  ))
                ) : (
                  <Text variant="body-sm/normal">{group.map(({ name }) => name).join(', ')}</Text>
                )}
              </section>
            )
          );
        })}
      </div>
    </Modal>
  );
};
