import { DiscordURL } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { ExpressiveModal, Heading, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { ActionRow } from '@/features/users/components/ActionRow';
import { TERMS_ARTWORK } from '@/shared/lib/artwork';
import styles from './StolenAccountModal.module.css';

interface StolenAccountModalProps extends ModalRenderProps {
  onMute: () => void;
}

const TIPS: { title: PlainMessage; description: PlainMessage }[] = [
  { title: t.LIKELY_ATO_TIPS_1, description: t.LIKELY_ATO_TIPS_1_DESCRIPTION },
  { title: t.LIKELY_ATO_TIPS_2, description: t.LIKELY_ATO_TIPS_2_DESCRIPTION },
  { title: t.LIKELY_ATO_TIPS_3, description: t.LIKELY_ATO_TIPS_3_DESCRIPTION },
];

/** What people with a stolen account often write, and what to do about it. */
export const StolenAccountModal = ({ onMute, ...props }: StolenAccountModalProps) => {
  const { onClose } = props;

  const mute = () => {
    onMute();
    void onClose();
  };

  return (
    <ExpressiveModal
      {...props}
      graphic={TERMS_ARTWORK}
      gradientColor="blue"
      title={intl.string(t.STRANGER_DANGER_TIPS_HEADER)}
      subtitle={intl.string(t.LIKELY_ATO_WARNING_TIPS_DESCRIPTION)}
      actions={[]}
    >
      <Stack gap={24}>
        <Stack gap={8}>
          <ol>
            {TIPS.map(({ title, description }, index) => (
              <li key={index} className={styles.tip}>
                <Heading className={styles.number} variant="heading-sm/semibold" color="text-brand" aria-hidden>
                  {index + 1}
                </Heading>

                <div className={styles.text}>
                  <Text variant="body-md/semibold" color="text-strong">
                    {intl.string(title)}
                  </Text>

                  <Text variant="body-xs/medium" color="text-subtle">
                    {intl.string(description)}
                  </Text>
                </div>
              </li>
            ))}
          </ol>

          <Heading variant="heading-xs/medium" color="text-link">
            {intl.format(t.LIKELY_ATO_WARNING_LEARN_MORE, { learnMoreLink: DiscordURL.Scams })}
          </Heading>
        </Stack>

        <Stack gap={4}>
          <Text variant="body-sm/medium">{intl.string(t.STRANGER_DANGER_MORE_HEADER)}</Text>

          <div className={styles.actions}>
            <ActionRow
              title={intl.string(t.LIKELY_ATO_WARNING_MORE_MUTE)}
              description={intl.string(t.LIKELY_ATO_WARNING_MORE_MUTE_DESCRIPTION)}
              buttonText={intl.string(t.LIKELY_ATO_WARNING_MORE_MUTE)}
              onClick={mute}
            />
          </div>
        </Stack>
      </Stack>
    </ExpressiveModal>
  );
};
